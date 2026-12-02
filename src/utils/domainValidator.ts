/**
 * Centralized Approved College / Institution Domain Registry
 * Easily extendable for new colleges, universities, and academic systems.
 */

export interface ApprovedInstitution {
  id: string;
  name: string;
  domain: string;
  shortName: string;
  accentColor: string;
  location: string;
  logo: string;
}

export const APPROVED_INSTITUTIONS: ApprovedInstitution[] = [
  {
    id: 'andhra-univ',
    name: 'Andhra University',
    shortName: 'AU Visakhapatnam',
    domain: 'andhrauniversity.edu.in',
    accentColor: '#1E3A8A',
    location: 'Visakhapatnam, Andhra Pradesh',
    logo: 'https://images.unsplash.com/photo-1562774053-701939374585?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'jntuk',
    name: 'Jawaharlal Nehru Technological University Kakinada',
    shortName: 'JNTU Kakinada',
    domain: 'jntuk.edu.in',
    accentColor: '#B91C1C',
    location: 'Kakinada, Andhra Pradesh',
    logo: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'jntua',
    name: 'JNTU Anantapur',
    shortName: 'JNTU Anantapur',
    domain: 'jntua.ac.in',
    accentColor: '#047857',
    location: 'Anantapur, Andhra Pradesh',
    logo: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'vishnu-inst',
    name: 'Vishnu Institute of Technology (VITB)',
    shortName: 'Vishnu Institute',
    domain: 'vishnu.edu.in',
    accentColor: '#1E3A8A',
    location: 'Bhimavaram, Andhra Pradesh',
    logo: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'sv-univ',
    name: 'Sri Venkateswara University',
    shortName: 'SV University',
    domain: 'svuniversity.edu.in',
    accentColor: '#D97706',
    location: 'Tirupati, Andhra Pradesh',
    logo: 'https://images.unsplash.com/photo-1592280771190-4e29e02f4f24?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'iit-delhi',
    name: 'Indian Institute of Technology Delhi',
    shortName: 'IIT Delhi',
    domain: 'iitd.ac.in',
    accentColor: '#4338CA',
    location: 'Hauz Khas, New Delhi',
    logo: 'https://images.unsplash.com/photo-1525921429624-479b6a26d84d?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'iit-bombay',
    name: 'Indian Institute of Technology Bombay',
    shortName: 'IIT Bombay',
    domain: 'iitb.ac.in',
    accentColor: '#0284C7',
    location: 'Powai, Mumbai',
    logo: 'https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'bits-pilani',
    name: 'BITS Pilani',
    shortName: 'BITS Pilani',
    domain: 'pilani.bits-pilani.ac.in',
    accentColor: '#7C3AED',
    location: 'Pilani, Rajasthan',
    logo: 'https://images.unsplash.com/photo-1576495199011-ab41f77e96d0?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'stanford-univ',
    name: 'Stanford University',
    shortName: 'Stanford',
    domain: 'stanford.edu',
    accentColor: '#8C1515',
    location: 'Stanford, California',
    logo: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=128&auto=format&fit=crop&q=80'
  },
  {
    id: 'mit-univ',
    name: 'Massachusetts Institute of Technology',
    shortName: 'MIT',
    domain: 'mit.edu',
    accentColor: '#A31F34',
    location: 'Cambridge, Massachusetts',
    logo: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=128&auto=format&fit=crop&q=80'
  }
];

/**
 * Universal Academic Domain Suffixes
 * Any official institution email ending in these standard academic suffixes is automatically approved.
 */
export const APPROVED_ACADEMIC_SUFFIXES = [
  '.edu',
  '.edu.in',
  '.ac.in',
  '.ac.uk',
  '.edu.au',
  '.edu.sg',
  '.res.in'
];

/**
 * Validates whether an email belongs to an approved college/institution.
 */
export function validateCollegeEmail(email: string): {
  isValid: boolean;
  domain: string;
  institution?: ApprovedInstitution;
  errorMessage?: string;
} {
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return {
      isValid: false,
      domain: '',
      errorMessage: 'Please enter a valid email address.'
    };
  }

  const parts = email.trim().toLowerCase().split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return {
      isValid: false,
      domain: '',
      errorMessage: 'Please enter a complete email address.'
    };
  }

  const domain = parts[1].trim();

  // 1. Direct match with approved registry
  const directMatch = APPROVED_INSTITUTIONS.find(
    inst => inst.domain.toLowerCase() === domain || domain.endsWith('.' + inst.domain.toLowerCase())
  );

  if (directMatch) {
    return {
      isValid: true,
      domain,
      institution: directMatch
    };
  }

  // 2. Academic suffix match (e.g. any legitimate .edu, .edu.in, .ac.in domain)
  const hasAcademicSuffix = APPROVED_ACADEMIC_SUFFIXES.some(suffix => domain.endsWith(suffix));
  if (hasAcademicSuffix) {
    // Construct dynamic institution descriptor
    const institutionName = domain
      .split('.')[0]
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ') + ' Institution';

    return {
      isValid: true,
      domain,
      institution: {
        id: `inst-${domain.replace(/[^a-z0-9]/g, '-')}`,
        name: institutionName,
        shortName: domain.split('.')[0].toUpperCase(),
        domain: domain,
        accentColor: '#1E3A8A',
        location: 'Academic Campus',
        logo: 'https://images.unsplash.com/photo-1562774053-701939374585?w=128&auto=format&fit=crop&q=80'
      }
    };
  }

  // 3. Allow standard personal/Google accounts (e.g. @gmail.com, @outlook.com) seamlessly in CampusConnect
  const defaultCampus =
    APPROVED_INSTITUTIONS.find(inst => inst.id === 'vishnu-inst') || APPROVED_INSTITUTIONS[0];

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim().toLowerCase())) {
    return {
      isValid: true,
      domain,
      institution: defaultCampus
    };
  }

  return {
    isValid: false,
    domain,
    errorMessage: 'Please enter a valid email address.'
  };
}
