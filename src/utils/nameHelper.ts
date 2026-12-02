/**
 * Name & Formatting Helper
 * 
 * Provides fallback formatting for display purposes when the real name
 * is not yet provided, prioritizing real names provided by Google Workspace.
 */

export function extractNameFromEmail(email: string): string {
  if (!email) return 'Campus Member';
  
  const localPart = email.includes('@') ? email.split('@')[0].trim() : email.trim();
  if (!localPart) return 'Campus Member';

  // If the email username contains digits (e.g., student roll numbers like 25pa1a4285, 25pa1a4268),
  // return the local part directly (e.g., '25pa1a4285') rather than mangling it into 'Pa A'.
  if (/\d/.test(localPart)) {
    return localPart;
  }

  // Replace delimiters with spaces: dots, underscores, hyphens, plus signs
  let cleaned = localPart.replace(/[\._\-\+]+/g, ' ');

  // Split CamelCase (e.g. "PraneethKumar" -> "Praneeth Kumar")
  cleaned = cleaned.replace(/([a-z])([A-Z])/g, '$1 $2');

  // Common Indian & Global Name Suffixes to split concatenated single-words cleanly
  const commonSuffixes = [
    'kumar', 'reddy', 'rao', 'sharma', 'singh', 'patel', 'gupta',
    'varma', 'chowdary', 'naidu', 'roy', 'sen', 'das', 'prasad',
    'devi', 'babu', 'mohan', 'raj', 'krishna', 'murthy', 'swamy',
    'sekhar', 'chandra', 'kanth', 'deep', 'varmha', 'nair', 'menon',
    'iyer', 'iyengar', 'pillai', 'verma', 'mishra', 'joshi'
  ];

  for (const sfx of commonSuffixes) {
    const regex = new RegExp(`^([a-zA-Z]{3,})(${sfx})$`, 'i');
    if (regex.test(cleaned)) {
      cleaned = cleaned.replace(regex, '$1 $2');
      break;
    }
  }

  // Capitalize each token
  const words = cleaned
    .split(/\s+/)
    .filter(w => w.length > 0)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

  if (words.length === 0) return localPart;
  return words.join(' ');
}

export function extractDepartmentFromEmail(email: string): string {
  if (!email) return 'Computer Science & Engineering';
  const lower = email.toLowerCase();

  if (lower.includes('aiml') || lower.includes('42') || lower.includes('ai.') || lower.includes('ml.')) {
    return 'Artificial Intelligence & Machine Learning';
  }
  if (lower.includes('aids') || lower.includes('45') || lower.includes('ds.') || lower.includes('data')) {
    return 'Artificial Intelligence & Data Science';
  }
  if (lower.includes('cse') || lower.includes('05') || lower.includes('cs.') || lower.includes('comp') || lower.includes('software')) {
    return 'Computer Science & Engineering';
  }
  if (lower.includes('ece') || lower.includes('04') || lower.includes('electronics') || lower.includes('comm')) {
    return 'Electronics & Communication Engineering';
  }
  if (lower.includes('eee') || lower.includes('02') || lower.includes('electrical')) {
    return 'Electrical & Electronics Engineering';
  }
  if (lower.includes('mech') || lower.includes('03') || lower.includes('mechanical') || lower.includes('auto')) {
    return 'Mechanical Engineering';
  }
  if (lower.includes('civil') || lower.includes('01') || lower.includes('struct')) {
    return 'Civil Engineering';
  }
  if (lower.includes('it.') || lower.includes('12') || lower.includes('infotech') || lower.includes('infosec')) {
    return 'Information Technology';
  }
  if (lower.includes('csbs') || lower.includes('57')) {
    return 'Computer Science & Business Systems';
  }

  return 'Computer Science & Engineering';
}
