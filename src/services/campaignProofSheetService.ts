import { CampaignProofData, CAMPAIGN_PROOF_ROWS } from '../data/campaignProofData';
import { SocialMediaProofData, SOCIAL_MEDIA_PROOF_ROWS } from '../data/socialMediaProofData';

export const STORAGE_KEY_CAMPAIGN_PROOF_URL = 'markyt_campaign_proof_sheet_url';
export const STORAGE_KEY_SOCIAL_PROOF_URL = 'markyt_social_proof_sheet_url';
export const DEFAULT_CAMPAIGN_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1JwWWs33PEisnF5F4t92HI3_Ew_BDtMrYoM1OBlYjGTI/export?format=csv&gid=907241193';

/**
 * Normalizes any Google Sheet URL (including /edit, /edit?usp=sharing, /edit#gid=0, etc.)
 * into a direct public CSV export endpoint.
 */
export const normalizeGoogleSheetUrl = (rawUrl: string): string => {
  let url = (rawUrl || '').trim();
  if (!url) return '';

  // Handle standard Google Sheets URLs (e.g. /edit, /edit?usp=sharing, /edit#gid=0, etc.)
  const sheetMatch = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (sheetMatch) {
    const sheetId = sheetMatch[1];
    
    // Check if there is a specific gid (sheet tab)
    const gidMatch = url.match(/[#&?]gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';

    // If it's already an export or gviz URL, keep it
    if (url.includes('/export?format=csv') || url.includes('/gviz/tq?tqx=out:csv')) {
      return url;
    }

    // Direct Google Sheets CSV export
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
  }

  return url;
};

/**
 * Gets the configured Campaign Proof Google Sheet URL from localStorage, env, or verified default
 */
export const getCampaignProofSheetUrl = (): string => {
  if (typeof window === 'undefined') return DEFAULT_CAMPAIGN_SHEET_URL;
  const stored = localStorage.getItem(STORAGE_KEY_CAMPAIGN_PROOF_URL);
  if (stored && stored.trim().length > 0) return normalizeGoogleSheetUrl(stored.trim());
  
  const envUrl = (import.meta.env.VITE_CAMPAIGN_PROOF_SHEET_URL || '').trim();
  if (envUrl) return normalizeGoogleSheetUrl(envUrl);

  return DEFAULT_CAMPAIGN_SHEET_URL;
};

/**
 * Saves or clears the configured Campaign Proof Google Sheet URL
 */
export const setCampaignProofSheetUrl = (url: string): void => {
  if (typeof window === 'undefined') return;
  if (!url || url.trim().length === 0) {
    localStorage.removeItem(STORAGE_KEY_CAMPAIGN_PROOF_URL);
  } else {
    localStorage.setItem(STORAGE_KEY_CAMPAIGN_PROOF_URL, normalizeGoogleSheetUrl(url.trim()));
  }
};

/**
 * Gets the configured Social Media Proof Google Sheet URL if set
 */
export const getSocialProofSheetUrl = (): string => {
  if (typeof window === 'undefined') return '';
  const stored = localStorage.getItem(STORAGE_KEY_SOCIAL_PROOF_URL);
  if (stored && stored.trim().length > 0) return normalizeGoogleSheetUrl(stored.trim());

  const envUrl = (import.meta.env.VITE_SOCIAL_PROOF_SHEET_URL || '').trim();
  if (envUrl) return normalizeGoogleSheetUrl(envUrl);

  return '';
};

/**
 * Saves or clears the configured Social Media Proof Google Sheet URL
 */
export const setSocialProofSheetUrl = (url: string): void => {
  if (typeof window === 'undefined') return;
  if (!url || url.trim().length === 0) {
    localStorage.removeItem(STORAGE_KEY_SOCIAL_PROOF_URL);
  } else {
    localStorage.setItem(STORAGE_KEY_SOCIAL_PROOF_URL, normalizeGoogleSheetUrl(url.trim()));
  }
};

/**
 * Parses CSV line handling quoted fields
 */
export const parseCsvLine = (text: string): string[] => {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur.trim());
  return result;
};

/**
 * Parses CSV text into both CampaignProofData rows and SocialMediaProofData rows
 */
export const parseCsvToData = (csvText: string): { campaignRows: CampaignProofData[]; socialRows: SocialMediaProofData[] } => {
  const lines = csvText.trim().split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return { campaignRows: [], socialRows: [] };

  const campaignRows: CampaignProofData[] = [];
  const socialRows: SocialMediaProofData[] = [];

  let currentMode: 'campaign' | 'social' = 'campaign';
  let campaignHeaders: string[] = [];
  let socialHeaders: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i]);
    if (vals.every(v => v === '')) continue;

    const lowerVals = vals.map(v => v.toLowerCase().replace(/[^a-z0-9]/g, ''));
    const lineJoined = vals.join(' ').toLowerCase();

    // Check if this row initiates the Social Media block
    const isSocialStart = 
      (lowerVals.some(v => v.includes('brand')) && (lowerVals.some(v => v.includes('post')) || lowerVals.some(v => v.includes('reel')))) ||
      lineJoined.includes('social media management') || 
      lineJoined.includes('social media');

    if (isSocialStart) {
      currentMode = 'social';
      if (lowerVals.some(v => v.includes('brand'))) {
        socialHeaders = lowerVals;
      }
      continue;
    }

    // Check if this row initiates the Campaign block
    const isCampaignStart = lowerVals.some(v => v.includes('campaign') || v.includes('client'));
    if (isCampaignStart && currentMode === 'campaign' && campaignHeaders.length === 0) {
      campaignHeaders = lowerVals;
      continue;
    }

    if (currentMode === 'campaign') {
      if (campaignHeaders.length === 0) {
        campaignHeaders = lowerVals;
        continue;
      }

      const getVal = (keys: string[], fallbackIdx: number): string => {
        for (const k of keys) {
          const foundIdx = campaignHeaders.findIndex(h => h.includes(k));
          if (foundIdx !== -1 && vals[foundIdx] !== undefined) return vals[foundIdx];
        }
        return vals[fallbackIdx] || '';
      };

      let rawCampaign = getVal(['campaign', 'client', 'name'], 0);
      if (!rawCampaign || rawCampaign.toLowerCase() === 'campaign') continue;

      let badgeText = '';
      let badgeVariant: 'amber' | 'emerald' = 'amber';

      const badgeMatch = rawCampaign.match(/\((day[^)]*|data[^)]*|new[^)]*)\)/i);
      if (badgeMatch) {
        badgeText = badgeMatch[1].trim();
        rawCampaign = rawCampaign.replace(badgeMatch[0], '').trim();
      } else {
        const explicitBadge = getVal(['badge'], -1);
        if (explicitBadge) {
          badgeText = explicitBadge;
          badgeVariant = explicitBadge.toLowerCase().includes('day') ? 'amber' : 'emerald';
        }
      }

      let campaignType = '';
      const typeMatch = rawCampaign.match(/\((carousel|video|reels?|static|catalog)\)/i);
      if (typeMatch) {
        campaignType = typeMatch[1].charAt(0).toUpperCase() + typeMatch[1].slice(1).toLowerCase();
        rawCampaign = rawCampaign.replace(typeMatch[0], '').trim();
      }

      const statusRaw = getVal(['delivery', 'status'], 1).toLowerCase();
      const status: 'Active' | 'Completed' | 'Paused' = statusRaw.includes('pause') 
        ? 'Paused' 
        : (statusRaw.includes('complete') ? 'Completed' : 'Active');

      const resultsRaw = getVal(['results', 'result'], 2).trim();
      const resultsClean = resultsRaw.replace(/[^0-9]/g, '');
      const results = (resultsClean === '0' || resultsClean === '' || resultsRaw === '0' || resultsRaw === '-')
        ? '-'
        : (parseInt(resultsClean, 10) || '-');

      const rawUnit = getVal(['resulttype', 'unit', 'type'], 3) || 'conversations';
      const isPurchase = rawUnit.toLowerCase().includes('purchase') || rawCampaign.toLowerCase().includes('clothing');
      const resultsUnit = isPurchase ? 'website purchases' : 'conversations';

      let costPerResult = getVal(['costresult', 'cost', 'cpr'], 4).trim();
      if (!costPerResult || costPerResult === '0' || costPerResult === '0.00' || costPerResult === '-' || costPerResult === '₹0' || costPerResult === '₹0.00') {
        costPerResult = '₹-';
      } else if (!costPerResult.startsWith('₹') && !costPerResult.startsWith('$')) {
        costPerResult = `₹${costPerResult}`;
      }

      const costPerUnit = isPurchase ? 'per purchase' : (getVal(['costbasis', 'basis', 'per'], 5) || 'per conv.');

      let amountSpent = getVal(['amountspent', 'spent', 'amount'], 6);
      if (amountSpent && !amountSpent.startsWith('₹') && !amountSpent.startsWith('$')) {
        amountSpent = `₹${amountSpent}`;
      }

      const budgetNote = getVal(['budgetspendnote', 'budgetnote', 'budget', 'note'], 7) || (amountSpent ? `${amountSpent} spent` : '');

      campaignRows.push({
        campaign: rawCampaign,
        campaignType: campaignType || undefined,
        status,
        isPurchase,
        isDayOne: badgeText.toLowerCase().includes('day'),
        badge: badgeText ? {
          text: badgeText.toUpperCase(),
          variant: badgeVariant,
        } : undefined,
        results,
        resultsUnit,
        costPerResult: costPerResult || '₹0.00',
        costPerUnit,
        amountSpent: amountSpent || '₹0.00',
        budgetNote: budgetNote || undefined,
      });
    } else {
      // Social Media rows
      if (socialHeaders.length === 0) {
        if (lowerVals.some(v => v.includes('brand'))) {
          socialHeaders = lowerVals;
          continue;
        } else {
          socialHeaders = ['brand', 'posts', 'reels', 'note'];
        }
      }

      const getSocialVal = (keys: string[], fallbackIdx: number): string => {
        for (const k of keys) {
          const foundIdx = socialHeaders.findIndex(h => h.includes(k));
          if (foundIdx !== -1 && vals[foundIdx] !== undefined) return vals[foundIdx];
        }
        return vals[fallbackIdx] || '';
      };

      const rawBrand = getSocialVal(['brand', 'client', 'name'], 0);
      if (!rawBrand || rawBrand.toLowerCase() === 'brand') continue;

      const postsRaw = getSocialVal(['post', 'posts'], 1).trim();
      const postsClean = postsRaw.replace(/[^0-9]/g, '');
      const posts = (postsClean === '0' || postsClean === '' || postsRaw === '0' || postsRaw === '-')
        ? '-'
        : (parseInt(postsClean, 10) || postsRaw);

      const reelsRaw = getSocialVal(['reel', 'reels'], 2).trim();
      const reelsClean = reelsRaw.replace(/[^0-9]/g, '');
      const reels = (reelsClean === '0' || reelsClean === '' || reelsRaw === '0' || reelsRaw === '-')
        ? '-'
        : (parseInt(reelsClean, 10) || reelsRaw);

      const periodNote = getSocialVal(['note', 'period', 'month', 'basis'], 3) || 'this month*';

      socialRows.push({
        brand: rawBrand,
        posts,
        reels,
        periodNote,
      });
    }
  }

  return { campaignRows, socialRows };
};

/**
 * Parses CSV text into verified CampaignProofData rows (backwards compatibility)
 */
export const parseCsvToRows = (csvText: string): CampaignProofData[] => {
  return parseCsvToData(csvText).campaignRows;
};

/**
 * Normalizes JSON array from Google Apps Script Web App
 */
export const normalizeJsonRows = (data: any): CampaignProofData[] => {
  const list = Array.isArray(data) ? data : (data.campaigns || data.rows || data.data || []);
  if (!Array.isArray(list) || list.length === 0) return [];

  return list.map((item: any) => {
    let rawCampaign = String(item.campaign || item.Campaign || item.client || item.name || '').trim();
    if (!rawCampaign) return null;

    let badgeText = '';
    const badgeMatch = rawCampaign.match(/\((day[^)]*|data[^)]*|new[^)]*)\)/i);
    if (badgeMatch) {
      badgeText = badgeMatch[1].trim();
      rawCampaign = rawCampaign.replace(badgeMatch[0], '').trim();
    } else {
      const bRaw = item.badge || item.Badge || '';
      badgeText = typeof bRaw === 'string' ? bRaw : (bRaw?.text || '');
    }

    // Extract campaign type tag like '(Carousel)', '(Video)', '(Reels)'
    let campaignType = String(item.campaignType || item.CampaignType || '').trim();
    if (!campaignType) {
      const typeMatch = rawCampaign.match(/\((carousel|video|reels?|static|catalog)\)/i);
      if (typeMatch) {
        campaignType = typeMatch[1].charAt(0).toUpperCase() + typeMatch[1].slice(1).toLowerCase();
        rawCampaign = rawCampaign.replace(typeMatch[0], '').trim();
      }
    }

    const statusRaw = String(item.status || item.Status || item.delivery || item.Delivery || 'Active').trim().toLowerCase();
    const status: 'Active' | 'Completed' | 'Paused' = statusRaw.includes('pause')
      ? 'Paused'
      : (statusRaw.includes('complete') ? 'Completed' : 'Active');

    const rawResults = item.results ?? item.Results ?? '';
    const resultsClean = String(rawResults).trim().replace(/[^0-9]/g, '');
    const results = (resultsClean === '0' || resultsClean === '' || String(rawResults).trim() === '0' || String(rawResults).trim() === '-')
      ? '-'
      : (Number(rawResults) || '-');

    const rawUnit = String(item.resultsUnit || item.ResultsUnit || item.resultType || (rawCampaign.toLowerCase().includes('clothing') ? 'website purchases' : 'conversations')).trim();
    const isPurchase = Boolean(item.isPurchase) || rawUnit.toLowerCase().includes('purchase') || rawCampaign.toLowerCase().includes('clothing');
    const resultsUnit = isPurchase ? 'website purchases' : 'conversations';

    let costPerResult = String(item.costPerResult || item.CostPerResult || item.cost || item.cpr || '').trim();
    if (!costPerResult || costPerResult === '0' || costPerResult === '0.00' || costPerResult === '-' || costPerResult === '₹0' || costPerResult === '₹0.00' || costPerResult === '₹-') {
      costPerResult = '₹-';
    } else if (!costPerResult.startsWith('₹') && !costPerResult.startsWith('$')) {
      costPerResult = `₹${costPerResult}`;
    }

    const costPerUnit = isPurchase ? 'per purchase' : String(item.costPerUnit || item.CostPerUnit || item.costBasis || 'per conv.').trim();

    let amountSpent = String(item.amountSpent || item.AmountSpent || item.spent || item.amount || '₹0.00').trim();
    if (amountSpent && !amountSpent.startsWith('₹') && !amountSpent.startsWith('$')) {
      amountSpent = `₹${amountSpent}`;
    }

    const budgetNote = item.budgetNote || item.BudgetNote || item.budgetSpendNote ? String(item.budgetNote || item.BudgetNote || item.budgetSpendNote).trim() : undefined;

    return {
      campaign: rawCampaign,
      campaignType: campaignType || undefined,
      status,
      isPurchase,
      isDayOne: badgeText.toLowerCase().includes('day'),
      badge: badgeText ? {
        text: badgeText.toUpperCase(),
        variant: badgeText.toLowerCase().includes('day') ? 'amber' : 'emerald',
      } : undefined,
      results,
      resultsUnit,
      costPerResult,
      costPerUnit,
      amountSpent,
      budgetNote,
    };
  }).filter((r): r is CampaignProofData => r !== null);
};

export interface CampaignProofSheetResult {
  rows: CampaignProofData[];
  socialRows: SocialMediaProofData[];
  isLive: boolean;
  error?: string;
}

/**
 * Fetches campaign rows and social media rows from Google Sheet URL
 */
export const fetchCampaignProofRows = async (apiUrl?: string): Promise<CampaignProofSheetResult> => {
  const rawUrl = (apiUrl || getCampaignProofSheetUrl()).trim();
  const url = normalizeGoogleSheetUrl(rawUrl);

  if (!url) {
    return { rows: CAMPAIGN_PROOF_ROWS, socialRows: SOCIAL_MEDIA_PROOF_ROWS, isLive: false };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const cacheBuster = `_t=${Date.now()}`;
    const requestUrl = url.includes('?') ? `${url}&${cacheBuster}` : `${url}?${cacheBuster}`;

    const res = await fetch(requestUrl, {
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        Accept: 'text/csv, application/json, text/plain, */*',
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const text = await res.text();
    let campaignRows: CampaignProofData[] = [];
    let socialRows: SocialMediaProofData[] = [];

    // Check if JSON
    try {
      const json = JSON.parse(text);
      campaignRows = normalizeJsonRows(json);
    } catch {
      // Parse as CSV with support for both campaign and social media sections
      const parsedData = parseCsvToData(text);
      campaignRows = parsedData.campaignRows;
      socialRows = parsedData.socialRows;
    }

    // If socialRows was not found in the main sheet, check if a separate social sheet URL was configured
    const socialUrl = getSocialProofSheetUrl();
    if (socialRows.length === 0 && socialUrl && socialUrl !== url) {
      try {
        const sController = new AbortController();
        const sTimeout = setTimeout(() => sController.abort(), 6000);
        const sCacheBuster = `_t=${Date.now()}`;
        const sRequestUrl = socialUrl.includes('?') ? `${socialUrl}&${sCacheBuster}` : `${socialUrl}?${sCacheBuster}`;
        const sRes = await fetch(sRequestUrl, {
          signal: sController.signal,
          cache: 'no-store',
          headers: { Accept: 'text/csv, text/plain, */*' }
        });
        clearTimeout(sTimeout);
        if (sRes.ok) {
          const sText = await sRes.text();
          const sParsed = parseCsvToData(sText);
          if (sParsed.socialRows.length > 0) {
            socialRows = sParsed.socialRows;
          }
        }
      } catch (e: any) {
        console.warn('[SocialProofSheet] Optional secondary sync warning:', e.message);
      }
    }

    return {
      rows: campaignRows.length > 0 ? campaignRows : CAMPAIGN_PROOF_ROWS,
      socialRows: socialRows.length > 0 ? socialRows : SOCIAL_MEDIA_PROOF_ROWS,
      isLive: campaignRows.length > 0 || socialRows.length > 0,
    };
  } catch (err: any) {
    console.warn('[CampaignProofSheet] Live sync error:', err.message);
    return { 
      rows: CAMPAIGN_PROOF_ROWS, 
      socialRows: SOCIAL_MEDIA_PROOF_ROWS, 
      isLive: false, 
      error: err.message 
    };
  }
};
