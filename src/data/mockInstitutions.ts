import { Institution, Announcement, TimetableSlot, LostAndFoundItem, BorrowItem, BorrowTransaction, ShuttleRoute, CampusBuilding } from '../types';

export const INITIAL_INSTITUTIONS: Institution[] = [
  {
    id: 'andhra_univ',
    name: 'Andhra University (AU, Visakhapatnam)',
    shortName: 'Andhra Univ',
    domain: 'andhrauniversity.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#1E3A8A', // Deep Royal Blue
    officialPortalUrl: 'https://www.andhrauniversity.edu.in',
    address: 'Waltair Junction, Visakhapatnam, Andhra Pradesh 530003',
    knowledgeBaseDocs: [
      {
        id: 'au-doc-1',
        title: 'AU Campus Library & Research Portal',
        category: 'Facilities',
        content: 'Dr. V.S. Krishna Memorial Library is open 8:00 AM to 10:00 PM for all registered AU students and faculty.',
        updatedAt: '2025-08-01'
      },
      {
        id: 'au-doc-2',
        title: 'AU College of Engineering Academic Regulations',
        category: 'Academics',
        content: 'Semester exams attendance requirement is 75% minimum. Hall tickets available on the official student portal.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'jntuk',
    name: 'Jawaharlal Nehru Technological University Kakinada (JNTUK)',
    shortName: 'JNTU Kakinada',
    domain: 'jntuk.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#991B1B', // Dark Red
    officialPortalUrl: 'https://www.jntuk.edu.in',
    address: 'Pithapuram Road, Kakinada, Andhra Pradesh 533003',
    knowledgeBaseDocs: [
      {
        id: 'jntuk-doc-1',
        title: 'R20 / R23 Academic Regulations & Credit Structure',
        category: 'Academics',
        content: 'Comprehensive B.Tech curriculum credit requirements, midterm evaluation pattern, and lab examination guidelines.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'jntua',
    name: 'Jawaharlal Nehru Technological University Anantapur (JNTUA)',
    shortName: 'JNTU Anantapur',
    domain: 'jntua.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#065F46', // Dark Emerald
    officialPortalUrl: 'https://www.jntua.ac.in',
    address: 'Sir Mokshagundam Vishveshwariah Road, Anantapur, AP 515002',
    knowledgeBaseDocs: [
      {
        id: 'jntua-doc-1',
        title: 'JNTUA Examination & Transcript Portal Services',
        category: 'Academics',
        content: 'Online application procedure for provisional certificates, migration certificates, and grade cards.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'svu_tirupati',
    name: 'Sri Venkateswara University (SVU, Tirupati)',
    shortName: 'SVU Tirupati',
    domain: 'svuniversity.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1532649538693-f3a2ec1bf8bd?w=150&auto=format&fit=crop&q=80',
    accentColor: '#854D0E', // Golden Amber
    officialPortalUrl: 'https://svuniversity.edu.in',
    address: 'SVU Campus, Tirupati, Andhra Pradesh 517502',
    knowledgeBaseDocs: [
      {
        id: 'svu-doc-1',
        title: 'SVU Central Library Digital Repository',
        category: 'Facilities',
        content: 'Access thousands of e-journals, research papers, and digitized manuscripts on campus Wi-Fi.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'vishnu_inst',
    name: 'Vishnu Institute of Technology (VITB, Bhimavaram)',
    shortName: 'Vishnu Institute',
    domain: 'vishnu.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#1E3A8A', // Deep Blue
    officialPortalUrl: 'https://vishnu.edu.in',
    address: 'Vishnupur, Kovvada, Bhimavaram, Andhra Pradesh 534202',
    knowledgeBaseDocs: [
      {
        id: 'vishnu-doc-1',
        title: 'Vishnu Institute Academic Portal & Regulations',
        category: 'Academics',
        content: 'Access semester exam notifications, attendance portal, and digital library repositories for VITB.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'vit_ap',
    name: 'VIT-AP University (Amaravati)',
    shortName: 'VIT-AP',
    domain: 'vitap.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#1D4ED8', // Vibrant Blue
    officialPortalUrl: 'https://vitap.ac.in',
    address: 'Inavolu, Beside AP Secretariat, Amaravati, AP 522237',
    knowledgeBaseDocs: [
      {
        id: 'vitap-doc-1',
        title: 'FFCS (Fully Flexible Credit System) Course Registration',
        category: 'Academics',
        content: 'Students can customize their timetables and faculty preferences via the VTOP student portal.',
        updatedAt: '2025-08-05'
      }
    ]
  },
  {
    id: 'srm_ap',
    name: 'SRM University AP (Amaravati)',
    shortName: 'SRM AP',
    domain: 'srmap.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=150&auto=format&fit=crop&q=80',
    accentColor: '#B91C1C', // Crimson
    officialPortalUrl: 'https://srmap.edu.in',
    address: 'Neerukonda, Mangalagiri Mandal, Guntur, AP 522502',
    knowledgeBaseDocs: [
      {
        id: 'srmap-doc-1',
        title: 'SRM AP Student Research & Innovation Grants',
        category: 'Academics',
        content: 'Undergraduate research opportunity programs (UROP) offer up to INR 50,000 grant funding per project.',
        updatedAt: '2025-08-04'
      }
    ]
  },
  {
    id: 'gitam_vizag',
    name: 'GITAM Deemed University (Visakhapatnam)',
    shortName: 'GITAM Vizag',
    domain: 'gitam.edu',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#0F766E', // Teal
    officialPortalUrl: 'https://www.gitam.edu',
    address: 'Gandhi Nagar, Rushikonda, Visakhapatnam, AP 530045',
    knowledgeBaseDocs: [
      {
        id: 'gitam-doc-1',
        title: 'GITAM G-STUDENT Portal & Library Resources',
        category: 'Facilities',
        content: 'Access online lectures, eBooks, assignments, and campus shuttle tracking.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'kl_univ',
    name: 'KL University (KLEF Deemed University)',
    shortName: 'KL University',
    domain: 'kluniversity.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#4C1D95', // Purple
    officialPortalUrl: 'https://www.kluniversity.in',
    address: 'Green Fields, Vaddeswaram, Guntur, AP 522302',
    knowledgeBaseDocs: [
      {
        id: 'kl-doc-1',
        title: 'KLU ERP Student Portal Guidelines',
        category: 'General',
        content: 'Track attendance, internal marks, fee payments, and hostel leave approvals online.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'anu_guntur',
    name: 'Acharya Nagarjuna University (ANU, Guntur)',
    shortName: 'ANU Guntur',
    domain: 'nagarjunauniversity.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#047857',
    officialPortalUrl: 'https://www.nagarjunauniversity.ac.in',
    address: 'NH16, Nagarjuna Nagar, Guntur, AP 522510',
    knowledgeBaseDocs: [
      {
        id: 'anu-doc-1',
        title: 'ANU Distance Education & Campus Timetables',
        category: 'Academics',
        content: 'Comprehensive schedules for degree and post-graduate semester examinations.',
        updatedAt: '2025-08-04'
      }
    ]
  },
  {
    id: 'sku_anantapur',
    name: 'Sri Krishnadevaraya University (SKU, Anantapur)',
    shortName: 'SKU Anantapur',
    domain: 'skuniversity.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#7C3AED',
    officialPortalUrl: 'https://skuniversity.ac.in',
    address: 'SV Puram, Anantapur, Andhra Pradesh 515003',
    knowledgeBaseDocs: [
      {
        id: 'sku-doc-1',
        title: 'SKU Academic Calendar & Research Guidelines',
        category: 'Academics',
        content: 'Ph.D. dissertation submission rules and PG semester timetable schedules.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'aknu_rajahmundry',
    name: 'Adikavi Nannaya University (AKNU, Rajamahendravaram)',
    shortName: 'AKNU Rajahmundry',
    domain: 'aknu.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1532649538693-f3a2ec1bf8bd?w=150&auto=format&fit=crop&q=80',
    accentColor: '#C2410C',
    officialPortalUrl: 'https://aknu.edu.in',
    address: 'NH-16, Rajanagaram, Rajamahendravaram, AP 533296',
    knowledgeBaseDocs: [
      {
        id: 'aknu-doc-1',
        title: 'AKNU Affiliated Colleges Exam Notifications',
        category: 'Academics',
        content: 'UG and PG degree examination fee payments and hall ticket downloads.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'yvu_kadapa',
    name: 'Yogi Vemana University (YVU, Kadapa)',
    shortName: 'YVU Kadapa',
    domain: 'yogivemanauniversity.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#0369A1',
    officialPortalUrl: 'https://yogivemanauniversity.ac.in',
    address: 'Vemanapuram, Kadapa, Andhra Pradesh 516005',
    knowledgeBaseDocs: [
      {
        id: 'yvu-doc-1',
        title: 'YVU Science & Humanities Research Labs',
        category: 'Facilities',
        content: 'Central instrumentation facility access guidelines for research scholars.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'rayalaseema_univ',
    name: 'Rayalaseema University (Kurnool)',
    shortName: 'Rayalaseema Univ',
    domain: 'rayalaseemauniversity.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#3730A3',
    officialPortalUrl: 'https://rayalaseemauniversity.ac.in',
    address: 'Pasupula Village, Nandyal Road, Kurnool, AP 518007',
    knowledgeBaseDocs: [
      {
        id: 'ru-doc-1',
        title: 'Rayalaseema University Examination Cell',
        category: 'Academics',
        content: 'Degree evaluation results, revaluation applications, and official mark memos.',
        updatedAt: '2025-08-04'
      }
    ]
  },
  {
    id: 'vsu_nellore',
    name: 'Vikrama Simhapuri University (VSU, Nellore)',
    shortName: 'VSU Nellore',
    domain: 'vsu.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#9D174D',
    officialPortalUrl: 'http://vsu.ac.in',
    address: 'Kakutur, Nellore, Andhra Pradesh 524320',
    knowledgeBaseDocs: [
      {
        id: 'vsu-doc-1',
        title: 'VSU Campus Library & Hostel Rules',
        category: 'Facilities',
        content: 'Hostel admissions, library membership cards, and digital catalog access.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'vignan_univ',
    name: 'Vignan\'s University (VFSTR Vadlamudi)',
    shortName: 'Vignan University',
    domain: 'vignan.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80',
    accentColor: '#BE185D',
    officialPortalUrl: 'https://www.vignan.ac.in',
    address: 'Vadlamudi, Guntur, AP 522213',
    knowledgeBaseDocs: [
      {
        id: 'vignan-doc-1',
        title: 'Vignan Placement & Career Guidance Cell',
        category: 'General',
        content: 'Training programs, mock interviews, and campus placement schedules.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'iit_tirupati',
    name: 'Indian Institute of Technology Tirupati (IIT Tirupati)',
    shortName: 'IIT Tirupati',
    domain: 'iittp.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#7C2D12',
    officialPortalUrl: 'https://www.iittp.ac.in',
    address: 'Yerpedu - Venkatagiri Road, Tirupati, AP 517619',
    knowledgeBaseDocs: [
      {
        id: 'iittp-doc-1',
        title: 'IIT Tirupati Permanent Campus Facilities',
        category: 'Facilities',
        content: 'State-of-the-art supercomputing labs, hostel amenities, and shuttle transport services.',
        updatedAt: '2025-08-05'
      }
    ]
  },
  {
    id: 'iiit_sricity',
    name: 'Indian Institute of Information Technology Sri City (IIIT Sri City)',
    shortName: 'IIIT Sri City',
    domain: 'iiits.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#1E40AF',
    officialPortalUrl: 'https://www.iiits.ac.in',
    address: '630 Gnan Marg, Sri City, Chittoor District, AP 517646',
    knowledgeBaseDocs: [
      {
        id: 'iiits-doc-1',
        title: 'IIIT Sri City B.Tech Curriculum & Research Centers',
        category: 'Academics',
        content: 'Center for AI and Data Science project opportunities and semester enrollment rules.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'iiitdm_kurnool',
    name: 'Indian Institute of Information Technology Kurnool (IIITDM Kurnool)',
    shortName: 'IIITDM Kurnool',
    domain: 'iiitk.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#0284C7',
    officialPortalUrl: 'http://iiitk.ac.in',
    address: 'Jagannathagattu Hill, Kurnool, AP 518007',
    knowledgeBaseDocs: [
      {
        id: 'iiitk-doc-1',
        title: 'IIITDM Kurnool Design & Prototyping Workshop Rules',
        category: 'Facilities',
        content: '3D printing equipment, CNC machining lab access, and safety protocols.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'spmvv_tirupati',
    name: 'Sri Padmavati Mahila Visvavidyalayam (SPMVV, Tirupati)',
    shortName: 'SPMVV Tirupati',
    domain: 'spmvv.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1532649538693-f3a2ec1bf8bd?w=150&auto=format&fit=crop&q=80',
    accentColor: '#831843',
    officialPortalUrl: 'https://www.spmvv.ac.in',
    address: 'Padmavathi Nagar, Tirupati, Andhra Pradesh 517502',
    knowledgeBaseDocs: [
      {
        id: 'spmvv-doc-1',
        title: 'SPMVV Women Innovation & Technology Hub',
        category: 'General',
        content: 'Incubation grants, skill development programs, and hostel security guidelines.',
        updatedAt: '2025-08-04'
      }
    ]
  },
  {
    id: 'brau_srikakulam',
    name: 'Dr. B.R. Ambedkar University (BRAU, Srikakulam)',
    shortName: 'BRAU Srikakulam',
    domain: 'brau.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#15803D',
    officialPortalUrl: 'https://brau.edu.in',
    address: 'Etcherla, Srikakulam, Andhra Pradesh 532410',
    knowledgeBaseDocs: [
      {
        id: 'brau-doc-1',
        title: 'BRAU Campus Examination & Degree Cell',
        category: 'Academics',
        content: 'Degree distribution dates, online marks verification, and academic calendar.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'vit_bhimavaram',
    name: 'Vishnu Institute of Technology (VITB, Bhimavaram)',
    shortName: 'VIT Bhimavaram',
    domain: 'vishnu.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#1D4ED8',
    officialPortalUrl: 'https://www.vishnu.edu.in',
    address: 'Vishnupur, Bhimavaram, West Godavari District, AP 534202',
    knowledgeBaseDocs: [
      {
        id: 'vitb-doc-1',
        title: 'VIT Bhimavaram Campus Placements & Innovation Center',
        category: 'Academics',
        content: 'Placement drive registrations, COE AI/ML laboratory guidelines, and semester timetables.',
        updatedAt: '2025-08-05'
      }
    ]
  },
  {
    id: 'svecw_bhimavaram',
    name: 'Shri Vishnu Engineering College for Women (SVECW, Bhimavaram)',
    shortName: 'SVECW Bhimavaram',
    domain: 'svecw.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#9333EA',
    officialPortalUrl: 'https://www.svecw.edu.in',
    address: 'Vishnupur, Bhimavaram, West Godavari District, AP 534202',
    knowledgeBaseDocs: [
      {
        id: 'svecw-doc-1',
        title: 'SVECW Robotics & Coding Club Events',
        category: 'Facilities',
        content: 'Annual hackathon rules, hostel night passes, and campus library digital portal.',
        updatedAt: '2025-08-04'
      }
    ]
  },
  {
    id: 'srkr_bhimavaram',
    name: 'Sagi Ramakrishnam Raju Engineering College (SRKR, Bhimavaram)',
    shortName: 'SRKR Bhimavaram',
    domain: 'srkrec.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#0284C7',
    officialPortalUrl: 'https://www.srkrec.ac.in',
    address: 'SRKR Marg, China Amiram, Bhimavaram, AP 534204',
    knowledgeBaseDocs: [
      {
        id: 'srkr-doc-1',
        title: 'SRKR Autonomous Academic Regulations & Exam Cell',
        category: 'Academics',
        content: 'Autonomous evaluation pattern, lab schedules, and mid-term exam rules.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'gvpce_vizag',
    name: 'Gayatri Vidya Parishad College of Engineering (GVPCE, Visakhapatnam)',
    shortName: 'GVPCE Vizag',
    domain: 'gvpce.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1532649538693-f3a2ec1bf8bd?w=150&auto=format&fit=crop&q=80',
    accentColor: '#15803D',
    officialPortalUrl: 'https://www.gvpce.ac.in',
    address: 'Madhurawada, Visakhapatnam, Andhra Pradesh 530048',
    knowledgeBaseDocs: [
      {
        id: 'gvpce-doc-1',
        title: 'GVPCE Research Centers & Library Portal',
        category: 'Facilities',
        content: 'IEEE e-journal subscriptions and central computer center opening hours.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'gmrit_rajam',
    name: 'GMR Institute of Technology (GMRIT, Rajam)',
    shortName: 'GMRIT Rajam',
    domain: 'gmrit.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#B91C1C',
    officialPortalUrl: 'https://www.gmrit.edu.in',
    address: 'GMR Nagar, Rajam, Srikakulam District, AP 532127',
    knowledgeBaseDocs: [
      {
        id: 'gmrit-doc-1',
        title: 'GMRIT STEP Incubation & Training Center',
        category: 'General',
        content: 'Student startup funding, internship credits, and campus hostel guidelines.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'vrsec_vijayawada',
    name: 'Velagapudi Ramakrishna Siddhartha Engineering College (VRSEC, Vijayawada)',
    shortName: 'VRSEC Vijayawada',
    domain: 'vrsiddhartha.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#0F766E',
    officialPortalUrl: 'https://www.vrsiddhartha.ac.in',
    address: 'Kanuru, Vijayawada, Andhra Pradesh 520007',
    knowledgeBaseDocs: [
      {
        id: 'vrsec-doc-1',
        title: 'VRSEC Autonomous Examination Rules',
        category: 'Academics',
        content: 'Credit transfer guidelines, revaluation results, and hall ticket portals.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'pvpsit_vijayawada',
    name: 'Prasad V. Potluri Siddhartha Institute of Technology (PVPSIT, Vijayawada)',
    shortName: 'PVPSIT Vijayawada',
    domain: 'pvpsiddhartha.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#4338CA',
    officialPortalUrl: 'https://www.pvpsiddhartha.ac.in',
    address: 'Kanuru, Vijayawada, Andhra Pradesh 520007',
    knowledgeBaseDocs: [
      {
        id: 'pvp-doc-1',
        title: 'PVPSIT Campus Shuttle & Training Cell',
        category: 'Facilities',
        content: 'CRT training schedules, campus bus route details, and fee counters.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'rvrjc_guntur',
    name: 'R.V.R. & J.C. College of Engineering (Guntur)',
    shortName: 'RVR & JC Guntur',
    domain: 'rvrjc.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#1E3A8A',
    officialPortalUrl: 'https://www.rvrjcce.ac.in',
    address: 'Chandramoulipuram, Chowdavaram, Guntur, AP 522019',
    knowledgeBaseDocs: [
      {
        id: 'rvr-doc-1',
        title: 'RVR & JC Placement Drive & Library Hours',
        category: 'Academics',
        content: 'Placement eligibility criteria, digital library ID cards, and sports complex timing.',
        updatedAt: '2025-08-04'
      }
    ]
  },
  {
    id: 'mits_madanapalle',
    name: 'Madanapalle Institute of Technology & Science (MITS, Madanapalle)',
    shortName: 'MITS Madanapalle',
    domain: 'mits.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1532649538693-f3a2ec1bf8bd?w=150&auto=format&fit=crop&q=80',
    accentColor: '#D97706',
    officialPortalUrl: 'https://www.mits.ac.in',
    address: 'Kadiri Road, Madanapalle, Annamayya District, AP 517325',
    knowledgeBaseDocs: [
      {
        id: 'mits-doc-1',
        title: 'MITS International Student Exchange & R&D Portal',
        category: 'General',
        content: 'Foreign university tie-ups, research grant applications, and hostel mess rules.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'gprec_kurnool',
    name: 'G. Pulla Reddy Engineering College (GPREC, Kurnool)',
    shortName: 'GPREC Kurnool',
    domain: 'gprec.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#047857',
    officialPortalUrl: 'https://www.gprec.ac.in',
    address: 'G. Pulla Reddy Nagar, Nandyal Road, Kurnool, AP 518007',
    knowledgeBaseDocs: [
      {
        id: 'gprec-doc-1',
        title: 'GPREC Autonomous Examination & Alumni Portal',
        category: 'Academics',
        content: 'Semester end exam schedules, transcript issuance, and alumni network.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'mbu_tirupati',
    name: 'Mohan Babu University / Sree Vidyanikethan (MBU, Tirupati)',
    shortName: 'MBU Tirupati',
    domain: 'mbu.asia',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#C2410C',
    officialPortalUrl: 'https://www.mbu.asia',
    address: 'Sree Sainath Nagar, A.Rangampet, Tirupati, AP 517102',
    knowledgeBaseDocs: [
      {
        id: 'mbu-doc-1',
        title: 'MBU Campus Life & Film / Tech Academy',
        category: 'Facilities',
        content: 'Hostel amenities, swimming pool passes, and innovation lab access rules.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'lbrce_mylavaram',
    name: 'Lakireddy Bali Reddy College of Engineering (LBRCE, Mylavaram)',
    shortName: 'LBRCE Mylavaram',
    domain: 'lbrce.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#0369A1',
    officialPortalUrl: 'https://www.lbrce.ac.in',
    address: 'L.B.Reddy Nagar, Mylavaram, NTR District, AP 521230',
    knowledgeBaseDocs: [
      {
        id: 'lbrce-doc-1',
        title: 'LBRCE Academic Regulations & Skill Development Cell',
        category: 'Academics',
        content: 'NPTEL credit transfer rules, APSSDC lab training, and mid-term marks.',
        updatedAt: '2025-08-05'
      }
    ]
  },
  {
    id: 'bec_bapatla',
    name: 'Bapatla Engineering College (BEC, Bapatla)',
    shortName: 'BEC Bapatla',
    domain: 'becbapatla.ac.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#6D28D9',
    officialPortalUrl: 'http://www.becbapatla.ac.in',
    address: 'Bapatla, Bapatla District, AP 522101',
    knowledgeBaseDocs: [
      {
        id: 'bec-doc-1',
        title: 'BEC Campus Library & Sports Complex Rules',
        category: 'Facilities',
        content: 'Library catalog search, indoor stadium timings, and college bus routes.',
        updatedAt: '2025-08-02'
      }
    ]
  },
  {
    id: 'anits_vizag',
    name: 'Anil Neerukonda Institute of Technology and Sciences (ANITS, Visakhapatnam)',
    shortName: 'ANITS Vizag',
    domain: 'anits.edu.in',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1532649538693-f3a2ec1bf8bd?w=150&auto=format&fit=crop&q=80',
    accentColor: '#1D4ED8',
    officialPortalUrl: 'https://www.anits.edu.in',
    address: 'Sangivalasa, Bheemunipatnam Mandal, Visakhapatnam, AP 531162',
    knowledgeBaseDocs: [
      {
        id: 'anits-doc-1',
        title: 'ANITS Autonomous Exam Cell & Placements',
        category: 'Academics',
        content: 'Training and placement cell schedule, attendance criteria, and grade cards.',
        updatedAt: '2025-08-03'
      }
    ]
  },
  {
    id: 'vvit_guntur',
    name: 'Vasireddy Venkatadri Institute of Technology (VVIT, Guntur)',
    shortName: 'VVIT Guntur',
    domain: 'vvitguntur.com',
    region: 'Andhra Pradesh',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#059669',
    officialPortalUrl: 'https://www.vvitguntur.com',
    address: 'Nambur, Pedakakani Mandal, Guntur, AP 522508',
    knowledgeBaseDocs: [
      {
        id: 'vvit-doc-1',
        title: 'VVIT Siemens Center of Excellence & AI Labs',
        category: 'Facilities',
        content: 'Siemens lab certification courses, coding club challenges, and transport passes.',
        updatedAt: '2025-08-04'
      }
    ]
  },
  {
    id: 'stanford',
    name: 'Stanford University',
    shortName: 'Stanford',
    domain: 'stanford.edu',
    region: 'Global',
    logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&auto=format&fit=crop&q=80',
    accentColor: '#8C1515', // Cardinal Red
    officialPortalUrl: 'https://www.stanford.edu',
    address: '450 Jane Stanford Way, Stanford, CA 94305',
    knowledgeBaseDocs: [
      {
        id: 'st-doc-1',
        title: 'Academic Calendar 2025-2026',
        category: 'Academics',
        content: 'Fall Quarter classes begin Sept 22. Thanksgiving recess Nov 24-28. Winter Quarter starts Jan 5.',
        updatedAt: '2025-08-01'
      }
    ]
  },
  {
    id: 'mit',
    name: 'Massachusetts Institute of Technology',
    shortName: 'MIT',
    domain: 'mit.edu',
    region: 'Global',
    logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    accentColor: '#A31F34', // MIT Red
    officialPortalUrl: 'https://www.mit.edu',
    address: '77 Massachusetts Ave, Cambridge, MA 02139',
    knowledgeBaseDocs: []
  },
  {
    id: 'berkeley',
    name: 'University of California, Berkeley',
    shortName: 'UC Berkeley',
    domain: 'berkeley.edu',
    region: 'Global',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    accentColor: '#003262', // Berkeley Blue
    officialPortalUrl: 'https://www.berkeley.edu',
    address: '110 Sproul Hall, Berkeley, CA 94720',
    knowledgeBaseDocs: []
  },
  {
    id: 'harvard',
    name: 'Harvard University',
    shortName: 'Harvard',
    domain: 'harvard.edu',
    region: 'Global',
    logoUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=150&auto=format&fit=crop&q=80',
    accentColor: '#A51C30',
    officialPortalUrl: 'https://www.harvard.edu',
    address: 'Massachusetts Hall, Cambridge, MA 02138',
    knowledgeBaseDocs: []
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-ap-1',
    institutionId: 'andhra_univ',
    title: 'AU Semester End Examinations Time Table Published',
    content: 'Semester examinations schedule for B.Tech, M.Tech, and B.Sc courses starting Sept 15 is published. Hall tickets available on the official student portal.',
    authorName: 'Directorate of Evaluation',
    authorRole: 'ADMIN',
    category: 'Academic',
    isPinned: true,
    createdAt: '2026-08-08T09:00:00Z'
  },
  {
    id: 'ann-ap-2',
    institutionId: 'jntuk',
    title: 'JNTUK R20 B.Tech Regular & Supplementary Exam Notifications',
    content: 'Online registration for II & III B.Tech I Semester Regular/Supply examinations is open. Last date without late fee is August 25.',
    authorName: 'Controller of Examinations',
    authorRole: 'ADMIN',
    category: 'Academic',
    isPinned: true,
    createdAt: '2026-08-07T11:00:00Z'
  },
  {
    id: 'ann-ap-3',
    institutionId: 'vit_ap',
    title: 'VIT-AP Hackathon & Tech Fest "VTAPP 2026" Registration',
    content: 'Annual international technical fest VTAPP 2026 registration is live on VTOP. Over INR 5 Lakhs in cash prizes across AI, Robotics, and IoT tracks.',
    authorName: 'Student Affairs Council',
    authorRole: 'FACULTY',
    category: 'Event',
    isPinned: true,
    createdAt: '2026-08-06T14:00:00Z'
  },
  {
    id: 'ann-ap-4',
    institutionId: 'srm_ap',
    title: 'SRM AP Campus Placement Drive 2026 Commences',
    content: 'Pre-placement training sessions for final year B.Tech and M.Tech students start on Monday. Check your CDC portal for registered company visits.',
    authorName: 'Career Development Centre',
    authorRole: 'ADMIN',
    category: 'General',
    isPinned: true,
    createdAt: '2026-08-08T10:00:00Z'
  },
  {
    id: 'ann-1',
    institutionId: 'stanford',
    title: 'Midterm Examination Schedule Released',
    content: 'Fall quarter midterm exam schedules for CS106B, MATH51, and PHYSICS41 are now posted on the Academic Portal. Please check your assigned room numbers.',
    authorName: 'Office of the Registrar',
    authorRole: 'ADMIN',
    category: 'Academic',
    isPinned: true,
    createdAt: '2026-08-07T10:00:00Z'
  },
  {
    id: 'ann-2',
    institutionId: 'stanford',
    title: 'Marguerite Shuttle Line Y Schedule Adjustment',
    content: 'Due to road maintenance on Serra Mall, Line Y shuttle stop #4 will temporarily shift 100 meters east near the Huang Engineering Center.',
    authorName: 'Campus Transportation Services',
    authorRole: 'ADMIN',
    category: 'General',
    isPinned: false,
    createdAt: '2026-08-08T08:30:00Z'
  },
  {
    id: 'ann-3',
    institutionId: 'mit',
    title: 'HackMIT 2026 Registration Open',
    content: 'Applications for HackMIT 2026 are now open for all enrolled undergraduate and graduate students. Early bird submission deadline is September 15.',
    authorName: 'EECS Department',
    authorRole: 'FACULTY',
    category: 'Event',
    isPinned: true,
    createdAt: '2026-08-06T14:00:00Z'
  }
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  {
    id: 'tt-1',
    institutionId: 'stanford',
    courseCode: 'CS 106B',
    courseName: 'Programming Abstractions in C++',
    instructorName: 'Prof. Mehran Sahami',
    dayOfWeek: 'Monday',
    startTime: '10:30',
    endTime: '11:50',
    room: 'Room 101',
    building: 'Huang Engineering Center',
    department: 'Computer Science',
    targetYear: '1st & 2nd Year',
    isCancelled: false
  },
  {
    id: 'tt-2',
    institutionId: 'stanford',
    courseCode: 'CS 106B',
    courseName: 'Programming Abstractions in C++',
    instructorName: 'Prof. Mehran Sahami',
    dayOfWeek: 'Wednesday',
    startTime: '10:30',
    endTime: '11:50',
    room: 'Room 101',
    building: 'Huang Engineering Center',
    department: 'Computer Science',
    targetYear: '1st & 2nd Year',
    isCancelled: false
  },
  {
    id: 'tt-3',
    institutionId: 'stanford',
    courseCode: 'MATH 51',
    courseName: 'Linear Algebra & Multivariable Calculus',
    instructorName: 'Dr. Jennifer Zhang',
    dayOfWeek: 'Tuesday',
    startTime: '13:30',
    endTime: '14:50',
    room: 'Auditorium A',
    building: 'Sloan Hall',
    department: 'Mathematics',
    targetYear: '1st Year',
    isCancelled: false
  },
  {
    id: 'tt-4',
    institutionId: 'stanford',
    courseCode: 'PHYSICS 41',
    courseName: 'Mechanics & Wave Motion',
    instructorName: 'Prof. Marcus Vance',
    dayOfWeek: 'Thursday',
    startTime: '09:00',
    endTime: '10:20',
    room: 'Lab 204',
    building: 'Varian Physics Building',
    department: 'Physics',
    targetYear: '2nd Year',
    isCancelled: false
  },
  {
    id: 'tt-5',
    institutionId: 'stanford',
    courseCode: 'CS 229',
    courseName: 'Machine Learning',
    instructorName: 'Prof. Andrew Ng',
    dayOfWeek: 'Friday',
    startTime: '15:00',
    endTime: '16:30',
    room: 'Main Lecture Hall',
    building: 'Gates Computer Science',
    department: 'Computer Science',
    targetYear: '3rd & 4th Year',
    isCancelled: false
  }
];

export const INITIAL_LOST_ITEMS: LostAndFoundItem[] = [
  {
    id: 'lf-1',
    institutionId: 'stanford',
    type: 'LOST',
    title: 'Apple AirPods Pro in Black Silicone Case',
    category: 'Electronics',
    description: 'Left behind near table #12 at Coupa Café (Huang Center). Has a small blue carabiner attached.',
    location: 'Huang Engineering Center',
    dateTime: '2026-08-08 11:30 AM',
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400&auto=format&fit=crop&q=80',
    reporterId: 'u-101',
    reporterName: 'David Chen',
    reporterEmail: 'dchen@stanford.edu',
    contactPhone: '+1 (650) 555-0182',
    status: 'OPEN',
    createdAt: '2026-08-08T12:00:00Z'
  },
  {
    id: 'lf-2',
    institutionId: 'stanford',
    type: 'FOUND',
    title: 'Stanford Student ID Card (Roll #ST-8821)',
    category: 'ID/Cards',
    description: 'Found on the lawn outside Green Library. Handed over to the library front desk supervisor.',
    location: 'Green Library Entrance',
    dateTime: '2026-08-07 04:15 PM',
    imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80',
    reporterId: 'u-102',
    reporterName: 'Sarah Jenkins',
    reporterEmail: 'sjenkins@stanford.edu',
    contactPhone: '+1 (650) 555-0199',
    status: 'OPEN',
    createdAt: '2026-08-07T16:30:00Z'
  },
  {
    id: 'lf-3',
    institutionId: 'stanford',
    type: 'LOST',
    title: 'TI-Nspire CX II CAS Graphic Calculator',
    category: 'Electronics',
    description: 'Lost during MATH 51 lecture in Sloan Hall auditorium. Has a yellow name sticker on the back.',
    location: 'Sloan Mathematics Hall',
    dateTime: '2026-08-06 02:00 PM',
    imageUrl: 'https://images.unsplash.com/photo-1611125832047-1d7ad1e8e48d?w=400&auto=format&fit=crop&q=80',
    reporterId: 'u-103',
    reporterName: 'Marcus Miller',
    reporterEmail: 'mmiller@stanford.edu',
    status: 'RESOLVED',
    createdAt: '2026-08-06T15:00:00Z'
  }
];

export const INITIAL_BORROW_ITEMS: BorrowItem[] = [
  {
    id: 'bi-1',
    institutionId: 'stanford',
    type: 'OFFER',
    title: 'TI-84 Plus CE Graphing Calculator',
    category: 'Electronics',
    description: 'Full battery, loaded with Python & Calculus apps. Available for midterm or exam week loan.',
    duration: 'Up to 1 week',
    condition: 'Like New',
    imageUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=400&auto=format&fit=crop&q=80',
    ownerId: 'u-104',
    ownerName: 'Emily Taylor',
    ownerDepartment: 'Electrical Engineering',
    status: 'AVAILABLE',
    ownerCreditScore: 125,
    ownerIsNewUser: false,
    createdAt: '2026-08-07T09:00:00Z'
  },
  {
    id: 'bi-2',
    institutionId: 'stanford',
    type: 'REQUEST',
    title: 'Chemistry Lab Coat (Size M) & Safety Goggles',
    category: 'Lab Gear',
    description: 'Urgently needed for Organic Chem lab session this Thursday afternoon (2:00 PM - 5:00 PM). Will return washed!',
    duration: '1 Afternoon',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&auto=format&fit=crop&q=80',
    ownerId: 'u-105',
    ownerName: 'Kevin Patel',
    ownerDepartment: 'Bioengineering',
    status: 'AVAILABLE',
    ownerCreditScore: 110,
    ownerIsNewUser: false,
    createdAt: '2026-08-08T08:00:00Z'
  },
  {
    id: 'bi-3',
    institutionId: 'stanford',
    type: 'OFFER',
    title: 'Stewart Calculus: Early Transcendentals (9th Ed)',
    category: 'Textbooks',
    description: 'Hardcover textbook in great condition. No highlighting or written notes.',
    duration: 'Entire Quarter',
    condition: 'Good',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80',
    ownerId: 'u-106',
    ownerName: 'Jessica Wong',
    ownerDepartment: 'Mathematics',
    status: 'AVAILABLE',
    ownerCreditScore: 135,
    ownerIsNewUser: false,
    createdAt: '2026-08-05T11:00:00Z'
  },
  {
    id: 'bi-4',
    institutionId: 'vishnu_inst',
    type: 'OFFER',
    title: 'Arduino Mega 2560 R3 + Sensor Expansion Shield',
    category: 'Electronics',
    description: 'Includes jumper wires, ultrasonic sensor, OLED display & breadboard. Great for Mini-Project or IoT lab.',
    duration: '4 Days',
    condition: 'Like New',
    imageUrl: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=400&auto=format&fit=crop&q=80',
    ownerId: 'u-v1',
    ownerName: 'Venkata Sai Teja',
    ownerDepartment: 'Electronics & Communication',
    status: 'AVAILABLE',
    ownerCreditScore: 120,
    ownerIsNewUser: false,
    createdAt: '2026-08-08T09:30:00Z'
  },
  {
    id: 'bi-5',
    institutionId: 'vishnu_inst',
    type: 'OFFER',
    title: 'Digital Signal Processing by Proakis (4th Edition)',
    category: 'Textbooks',
    description: 'Essential textbook with highlighted formulas and semester exam previous year questions marked.',
    duration: '2 Weeks',
    condition: 'Good',
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&auto=format&fit=crop&q=80',
    ownerId: 'u-v2',
    ownerName: 'Priya Nandini',
    ownerDepartment: 'ECE Department',
    status: 'AVAILABLE',
    ownerCreditScore: 100,
    ownerIsNewUser: true,
    createdAt: '2026-08-09T10:15:00Z'
  }
];

export const INITIAL_BORROW_TRANSACTIONS: BorrowTransaction[] = [
  {
    id: 'tx-sample-1',
    institutionId: 'stanford',
    itemId: 'bi-1',
    itemTitle: 'TI-84 Plus CE Graphing Calculator',
    itemCategory: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=400&auto=format&fit=crop&q=80',
    lenderId: 'u-104',
    lenderName: 'Emily Taylor',
    lenderEmail: 'etaylor@stanford.edu',
    lenderCreditScore: 125,
    borrowerId: 'u-student-test',
    borrowerName: 'Campus Scholar',
    borrowerEmail: 'scholar@stanford.edu',
    borrowerCreditScore: 100,
    status: 'ACCEPTED',
    handoffQrCode: 'CAMPUS_HANDOFF:tx-sample-1:u-104:bi-1',
    returnQrCode: 'CAMPUS_RETURN:tx-sample-1:u-student-test:bi-1',
    agreedDurationDays: 3,
    expectedReturnDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    gracePeriodDeadline: new Date(Date.now() + 5 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString()
  }
];

export const INITIAL_SHUTTLE_ROUTES: ShuttleRoute[] = [
  {
    id: 'sr-1',
    institutionId: 'stanford',
    routeName: 'Marguerite Line X (Clockwise Loop)',
    routeColor: '#8C1515',
    operatingHours: '06:00 AM - 08:30 PM (Mon-Fri)',
    frequencyMinutes: 12,
    stops: [
      { id: 'st-1', name: 'Main Quad & Oval', latitude: 37.4275, longitude: -122.1697 },
      { id: 'st-2', name: 'Huang Engineering Center', latitude: 37.4282, longitude: -122.1738 },
      { id: 'st-3', name: 'Tressider Student Union', latitude: 37.4245, longitude: -122.1705 },
      { id: 'st-4', name: 'Stanford Hospital & Medical Center', latitude: 37.4331, longitude: -122.1758 },
      { id: 'st-5', name: 'Caltrain Palo Alto Transit Center', latitude: 37.4431, longitude: -122.1650 }
    ],
    nextArrivals: [
      { stopName: 'Huang Engineering Center', minutes: 3 },
      { stopName: 'Tressider Student Union', minutes: 9 },
      { stopName: 'Main Quad & Oval', minutes: 15 }
    ]
  },
  {
    id: 'sr-2',
    institutionId: 'stanford',
    routeName: 'Marguerite Line Y (Counter-Clockwise)',
    routeColor: '#005051',
    operatingHours: '06:15 AM - 09:00 PM (Mon-Fri)',
    frequencyMinutes: 15,
    stops: [
      { id: 'st-6', name: 'Palo Alto Caltrain Station', latitude: 37.4431, longitude: -122.1650 },
      { id: 'st-7', name: 'Green Library', latitude: 37.4265, longitude: -122.1668 },
      { id: 'st-8', name: 'Graduate School of Business', latitude: 37.4290, longitude: -122.1620 },
      { id: 'st-9', name: 'Stanford Shopping Center', latitude: 37.4420, longitude: -122.1720 }
    ],
    nextArrivals: [
      { stopName: 'Green Library', minutes: 5 },
      { stopName: 'Palo Alto Caltrain Station', minutes: 18 }
    ]
  }
];

export const INITIAL_BUILDINGS: CampusBuilding[] = [
  {
    id: 'bld-1',
    institutionId: 'stanford',
    name: 'Main Quadrangle & Memorial Church',
    code: 'QUAD',
    category: 'Academic',
    description: 'Historical centerpiece of Stanford campus. Home to humanities departments and historic arcade archways.',
    latitude: 37.4275,
    longitude: -122.1697,
    floors: 3,
    openingHours: '07:00 AM - 10:00 PM',
    xPct: 50,
    yPct: 45
  },
  {
    id: 'bld-2',
    institutionId: 'stanford',
    name: 'Huang Engineering Center',
    code: 'HEC',
    category: 'Academic',
    description: 'School of Engineering headquarters with Coupa Café, NVIDIA Auditorium, and modern collaboration labs.',
    latitude: 37.4282,
    longitude: -122.1738,
    floors: 4,
    openingHours: '07:00 AM - 11:00 PM',
    xPct: 28,
    yPct: 35
  },
  {
    id: 'bld-3',
    institutionId: 'stanford',
    name: 'Green Library (Cecil H. Green)',
    code: 'GREEN',
    category: 'Library',
    description: 'Main research library on campus offering quiet study zones, 24-hour study hall, and tech equipment rental.',
    latitude: 37.4265,
    longitude: -122.1668,
    floors: 5,
    openingHours: '08:00 AM - 12:00 AM',
    xPct: 68,
    yPct: 52
  },
  {
    id: 'bld-4',
    institutionId: 'stanford',
    name: 'Tressider Memorial Student Union',
    code: 'TRES',
    category: 'Dining',
    description: 'Student hub with CoHo Café, Panda Express, Subway, Stanford Bookstore, and outdoor dining patio.',
    latitude: 37.4245,
    longitude: -122.1705,
    floors: 2,
    openingHours: '07:00 AM - 10:00 PM',
    xPct: 45,
    yPct: 70
  },
  {
    id: 'bld-5',
    institutionId: 'stanford',
    name: 'Gates Computer Science Building',
    code: 'GATES',
    category: 'Academic',
    description: 'Department of Computer Science with AI laboratories, robotics workspace, and research auditoriums.',
    latitude: 37.4300,
    longitude: -122.1730,
    floors: 4,
    openingHours: '24/7 (Card Access)',
    xPct: 30,
    yPct: 20
  },
  {
    id: 'bld-6',
    institutionId: 'stanford',
    name: 'Arrillaga Family Dining & Recreation',
    code: 'AFRC',
    category: 'Sports',
    description: 'Fitness centers, basketball courts, swimming pool, and nutritious dining hall.',
    latitude: 37.4230,
    longitude: -122.1620,
    floors: 3,
    openingHours: '06:00 AM - 11:00 PM',
    xPct: 82,
    yPct: 78
  }
];
