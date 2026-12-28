export interface BoardMember {
  name: string;
  role?: string;
  descriptor?: string;
  organizationLines?: string[];
  imageSrc: string;
  imageAlt: string;
}

const placeholderAvatar = '/images/avatarimages.png';

export const boardMembers: BoardMember[] = [
  {
    name: 'Dr. Priyantha Weerasinghe',
    descriptor: 'Chairman',
    organizationLines: ['Rubber Research Board of Sri Lanka'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Dr. Priyantha Weerasinghe',
  },
  {
    name: 'Dr. E. S. Munasinghe',
    descriptor: 'Director',
    organizationLines: ['Rubber Research Institute of Sri Lanka'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Dr. E. S. Munasinghe',
  },
  {
    name: 'Mr. Rohana S. Hapugaswatte',
    descriptor: 'Director General',
    organizationLines: ['Rubber Development Department'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. Rohana S. Hapugaswatte',
  },
  {
    name: 'Mr. Shanaka Samaradiwakara',
    descriptor: 'Director/CEO',
    organizationLines: ['Malwatte Valley Plantations PLC', 'Chairman of the Planters’ Association of Ceylon'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. Shanaka Samaradiwakara',
  },
  {
    name: 'Mrs. P. Chamika Mummullage',
    descriptor: 'Senior Assistant Secretary',
    organizationLines: ['Representative of the Ministry of Plantation and Community Infrastructure'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mrs. P. Chamika Mummullage',
  },
  {
    name: 'Mrs. P.D.L.P Senarathna',
    descriptor: 'Director',
    organizationLines: ['National Budget Department, Ministry of Finance', 'Representative of the Treasury'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mrs. P.D.L.P Senarathna',
  },
  {
    name: 'Mr. Manoj Udugampola',
    descriptor: 'Chief Operating Officer (Rubber)',
    organizationLines: ['Agalawatte Plantations PLC', 'Director, Damoro Holdings (Private) Limited', 'Representative of the Planters Association of Ceylon'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. Manoj Udugampola',
  },
  {
    name: 'Mr. Viren Ruberu',
    descriptor: 'Director, Plantations (Rubber), Low Country',
    organizationLines: ['Kelani Valley Plantations PLC', 'Representative of the Planters Association of Ceylon'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. Viren Ruberu',
  },
  {
    name: 'Prof. R. Saman Dharmakeerthi',
    descriptor: 'Chairman',
    organizationLines: ['Sri Lanka Council for Agricultural Research Policy'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Prof. R. Saman Dharmakeerthi',
  },
  {
    name: 'Dr. Susantha Siriwardena',
    descriptor: 'Representative of the Small Rubber Holders',
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Dr. Susantha Siriwardena',
  },
  {
    name: 'Mr. Janaka Alahakoon',
    descriptor: 'Representative of the Small Rubber Holders',
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. Janaka Alahakoon',
  },
  {
    name: 'Mr. B.C. Gunasekara',
    descriptor: 'Representative of Colombo Rubber Traders’ Association',
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. B.C. Gunasekara',
  },
  {
    name: 'Mr. Justin Senevirathne',
    descriptor: 'Director',
    organizationLines: ['Lalan Rubbers (Pvt) Ltd.', 'Representative of the Sri Lanka Association of Manufactures & Exporters'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. Justin Senevirathne',
  },
  {
    name: 'Dr. C. K. Jayasinghe',
    descriptor: 'Representative of the Trade Union',
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Dr. C. K. Jayasinghe',
  },
  {
    name: 'Mr. Kamalnath Jinadasa',
    descriptor: 'Representative of the Trade Union',
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mr. Kamalnath Jinadasa',
  },
];

export const attendanceMembers: BoardMember[] = [
  {
    name: 'Mrs. U K A Tharinduni',
    descriptor: 'Administrative Office',
    organizationLines: ['(Cover up Duties for Board Secretary)'],
    imageSrc: placeholderAvatar,
    imageAlt: 'Portrait of Mrs. U K A Tharinduni',
  },
];
