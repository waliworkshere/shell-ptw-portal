/**
 * Inspections and audits (client templates, word for word):
 *  - Shell Retail outlet construction works Site Inspection (PEP 2.5 Appendix B, V2) + a Worker welfare section
 *  - Artelia Worker Accommodation Audit
 * Every item is answered OK / Not OK / N/A with a comment and photos. A "Not OK" opens an action that is tracked
 * until it is closed. Site inspection items carry the template's priority: A = stop until rectified,
 * B = rectify within 24 hours, C = within 48 hours, D = within 7 days.
 */
import type { Inspection, InspectionAnswer, InspectionKind, Role, User } from './types';

export type Priority = 'A' | 'B' | 'C' | 'D';
export interface TemplateItem { key: string; n: string; text: string; priority?: Priority }
export interface TemplateSection { key: string; title: string; note?: string; items: TemplateItem[] }

export const PRIORITY_LABEL: Record<Priority, string> = {
  A: 'A · Stop: cannot proceed until rectified',
  B: 'B · Rectify within 24 hours',
  C: 'C · Rectify within 48 hours',
  D: 'D · Rectify within 7 days',
};
export const PRIORITY_HOURS: Record<Priority, number> = { A: 0, B: 24, C: 48, D: 168 };

export const SITE_INSPECTION: TemplateSection[] = [
 {
  "key": "s1",
  "title": "Work site fencing, roads and path areas",
  "items": [
   {
    "key": "s1_1",
    "n": "1.1",
    "text": "Is the construction site securely closed off to the public and to all normal traffic? a) Do service station customers have safe access to the sales building and open facilities?",
    "priority": "A"
   },
   {
    "key": "s1_7",
    "n": "1.7",
    "text": "Are the following signs clearly displayed on the construction site? No smoking, green zone and red zone, first aid, emergency route and muster point.",
    "priority": "C"
   },
   {
    "key": "s1_8",
    "n": "1.8",
    "text": "Are all existing manholes/openings in the construction area securely covered or fenced",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s2",
  "title": "Demolition, dismantling and structural alteration",
  "items": [
   {
    "key": "s2_1",
    "n": "2.1",
    "text": "Has a demolition plan been prepared, is it on site available for inspection and is the work practice following the plan?",
    "priority": "A"
   },
   {
    "key": "s2_2",
    "n": "2.2",
    "text": "Is Line of Fire implemented to keep people away from demolition work?",
    "priority": "A"
   },
   {
    "key": "s2_8",
    "n": "2.8",
    "text": "Are fire precautions in place?",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s3",
  "title": "Contractor General HSSE Provisions",
  "items": [
   {
    "key": "s3_3",
    "n": "3.3",
    "text": "Is there a Construction phase Health and Safety plan on site and is it kept up to date?",
    "priority": "C"
   },
   {
    "key": "s3_4",
    "n": "3.4",
    "text": "Is the site's daily-log up to date and all the records properly taken?",
    "priority": "B"
   },
   {
    "key": "s3_7",
    "n": "3.7",
    "text": "Is all material carefully and safely stacked and stored? Is all material stacked well clear of all excavations, work areas, etc.?",
    "priority": "A"
   },
   {
    "key": "s3_8",
    "n": "3.8",
    "text": "Is waste material stored safely and removed as soon as not anymore required?",
    "priority": "D"
   },
   {
    "key": "s3_11",
    "n": "3.11",
    "text": "Are workers welfare facilities provided?",
    "priority": "B"
   },
   {
    "key": "s3_12",
    "n": "3.12",
    "text": "Are workers welfare facilities in compliance with worker welfare management plan?",
    "priority": "C"
   }
  ]
 },
 {
  "key": "s4",
  "title": "Safety regulations, rules and requirements",
  "items": [
   {
    "key": "s4_1",
    "n": "4.1",
    "text": "Have site staff received full training in the particular precautions when working at a Mobility Site, including the Life Saving Rules?",
    "priority": "A"
   },
   {
    "key": "s4_3",
    "n": "4.3",
    "text": "Are accident prevention regulations and warning posters on display in both the site office and workmen’s hut (including the Life Saving Rules)?",
    "priority": "C"
   },
   {
    "key": "s4_4",
    "n": "4.4",
    "text": "Are all method statements, risk assessments and JHA's available in the site office?",
    "priority": "B"
   },
   {
    "key": "s4_7",
    "n": "4.7",
    "text": "Is a suitable first aid kit on site? Is it clean, tidy and complete with a contents list including expiry dates?",
    "priority": "A"
   },
   {
    "key": "s4_9",
    "n": "4.9",
    "text": "Are emergency procedures posted in the site office?",
    "priority": "B"
   }
  ]
 },
 {
  "key": "s5",
  "title": "Protective Clothing",
  "items": [
   {
    "key": "s5_1",
    "n": "5.1",
    "text": "Is protective footwear, hi viz vest and an approved hard hat worn by all persons on the construction site (except in the green zone)?",
    "priority": "A"
   },
   {
    "key": "s5_3",
    "n": "5.3",
    "text": "Where required, do the persons carrying out the specific hazardous task, wear the appropriate, additional protective equipment as per JHA/WCF requirements?",
    "priority": "A"
   },
   {
    "key": "s5_4",
    "n": "5.4",
    "text": "Where required, is additional safety equipment, properly stored and readily available in the site office? (safety hats, goggles / visors, personal ear protection, industrial safety gloves, dust masks, spare fire extinguishers, outdoor wind and weatherproof clothing)",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s6",
  "title": "Product (Mobility fuels) safety",
  "items": [
   {
    "key": "s6_1",
    "n": "6.1",
    "text": "Are the Contractor, all workmen and sub-contractors fully aware of the location and safety implications of the hazardous areas relating to petroleum products and the different zones of flammable atmosphere?",
    "priority": "A"
   },
   {
    "key": "s6_4",
    "n": "6.4",
    "text": "Are all retained fuel lines, vents, fill points and tanks, made safe, clearly marked and protected against accidental damage, for the duration of the work?",
    "priority": "B"
   },
   {
    "key": "s6_9",
    "n": "6.9",
    "text": "Is all electrical equipment and test equipment for use within the hazardous areas, of the correct type and specification?",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s7",
  "title": "Work practices: hazardous works",
  "items": [
   {
    "key": "s7_1",
    "n": "7.1",
    "text": "If hot work activities are taking place: Has a hot work permit been issued?",
    "priority": "A"
   },
   {
    "key": "s7_4",
    "n": "7.4",
    "text": "Are Material Safety Data Sheets available?",
    "priority": "C"
   }
  ]
 },
 {
  "key": "s8",
  "title": "Work practices: confined spaces",
  "items": [
   {
    "key": "s8_1",
    "n": "8.1",
    "text": "Are confined space rules being followed, when work is carried out in inspection chambers?",
    "priority": "A"
   },
   {
    "key": "s8_4",
    "n": "8.4",
    "text": "Is the work being carried out in accordance with the requirements of the work permit?",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s9",
  "title": "Work practices: working at height",
  "items": [
   {
    "key": "s9_1",
    "n": "9.1",
    "text": "Are the public and site staff protected against falling materials, when work is at high level?",
    "priority": "A"
   },
   {
    "key": "s9_3",
    "n": "9.3",
    "text": "Are all ladders suitable for use, on a firm level base and properly setup for a safe use?",
    "priority": "A"
   },
   {
    "key": "s9_4",
    "n": "9.4",
    "text": "Are all scaffolds founded upon stable firm ground, braced or tied into a structure, and capable of supporting the optimum loads?",
    "priority": "A"
   },
   {
    "key": "s9_6",
    "n": "9.6",
    "text": "Do scafolds have 'scaftags' to identify that they are fit for use ?",
    "priority": "A"
   },
   {
    "key": "s9_7",
    "n": "9.7",
    "text": "Are personnel working on open roofs, canopies or other areas where exists the risk of falling from 1.8m or above, equipped with harnesses, lifelines and properly hooked?",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s10",
  "title": "Work practices: excavations and ground work",
  "items": [
   {
    "key": "s10_1",
    "n": "10.1",
    "text": "Are all underground services, structures and other underground facilities, clearly identified and marked prior to the commencement of excavation works?",
    "priority": "A"
   },
   {
    "key": "s10_2",
    "n": "10.2",
    "text": "Are all excavations adequately shored or are their sides battered to a safe angle?",
    "priority": "A"
   },
   {
    "key": "s10_6",
    "n": "10.6",
    "text": "Are there strong rigid fencing/barriers around all excavations?",
    "priority": "A"
   },
   {
    "key": "s10_8",
    "n": "10.8",
    "text": "Have the necessary checks and safeguards been carried out to protect the stability of nearby buildings, underground services, etc.?",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s11",
  "title": "Electrical Safety",
  "items": [
   {
    "key": "s11_3",
    "n": "11.3",
    "text": "Are all electrical systems sound? (e.g., free of exposed wiring, no cuts in the cable insulation, no damaged casings, no missing screws, no signs of burning or over heating at sockets, RCD trips functioning, etc.)",
    "priority": "A"
   },
   {
    "key": "s11_4",
    "n": "11.4",
    "text": "Are all temporary electrical supplies provided through a weatherproof main control box, fitted with accurate trip fuses and weatherproof socket outlets?",
    "priority": "A"
   },
   {
    "key": "s11_9",
    "n": "11.9",
    "text": "When work is carried out on electrical circuits and equipment is the relevant Miniature Circuit Breaker (MCB) or switch fuse locked off and suitably labelled to prevent reactivation?",
    "priority": "A"
   }
  ]
 },
 {
  "key": "s12",
  "title": "Worker welfare",
  "items": [
   {
    "key": "sww_1",
    "n": "12.1",
    "text": "Is there a hygienic place allocated for food storage and dining?",
    "priority": "C"
   },
   {
    "key": "sww_2",
    "n": "12.2",
    "text": "Are pests controlled at the site?",
    "priority": "C"
   },
   {
    "key": "sww_3",
    "n": "12.3",
    "text": "Do workers get access to clean and cool drinking water?",
    "priority": "B"
   },
   {
    "key": "sww_4",
    "n": "12.4",
    "text": "Are toilets available in the work site and clean?",
    "priority": "B"
   },
   {
    "key": "sww_5",
    "n": "12.5",
    "text": "Is safe transportation to and from the work site arranged?",
    "priority": "B"
   },
   {
    "key": "sww_6",
    "n": "12.6",
    "text": "Are retiring rooms or tents available in the work site?",
    "priority": "C"
   }
  ]
 }
];

export const ACCOMMODATION_AUDIT: TemplateSection[] = [
 {
  "key": "a1",
  "title": "Direct management & Indirect management",
  "items": [
   {
    "key": "a1a",
    "n": "1a",
    "text": "Is the company have a written worker welfare plan for worker accommodation?"
   },
   {
    "key": "a1b",
    "n": "1b",
    "text": "Do the company's rules and regulations concerning accommodation adhere to international guidelines and standards, as well as local legislation and are reasonable and non-discriminatory?"
   }
  ]
 },
 {
  "key": "a2",
  "title": "Building Construction",
  "items": [
   {
    "key": "a2a",
    "n": "2a",
    "text": "Does the company ensures that worker accommodation meets local building codes and are of sound construction and resistant to extreme weather events?"
   },
   {
    "key": "a2b",
    "n": "2b",
    "text": "Does the accommodation meets all passive and active fire safety requirements, including fire and gas detection systems?"
   },
   {
    "key": "a2c",
    "n": "2c",
    "text": "Does the accomadation located away from site-specific hazards such as blast zones or toxic fumes?"
   }
  ],
  "note": "Minimum recommendation: Adhere to IBC or local building code, whichever is more strict Min. distance between building facades should be at least 8 mtr."
 },
 {
  "key": "a3",
  "title": "Medical facilities",
  "items": [
   {
    "key": "a3a",
    "n": "3a",
    "text": "Does the company ensures adequate medical facilities, equipment, and personnel are available at accomadation?"
   },
   {
    "key": "a3b",
    "n": "3b",
    "text": "Does the number of first aid kits adequate for the number of workers available?"
   }
  ],
  "note": "Minimum recommendation: Health centre facilities must be designed and scaled to the potential size of the workforce - refer to Shell \"HEALTH SERVICES – GUIDE TO PLANNING, DESIGN and OPERATIONS\""
 },
 {
  "key": "a4",
  "title": "Heating/Air Conditioning/Ventilation",
  "items": [
   {
    "key": "a4a",
    "n": "4a",
    "text": "Do you ensure that the company provides sleeping accommodations and recreational facilities with comfortable and healthy resting environments by providing appropriate heating, air conditioning, ventilation, and noise control?"
   },
   {
    "key": "a4b",
    "n": "4b",
    "text": "Does the accommodation located in cold weather zones maintain a temperature of around 20 degrees Celsius despite the need for adequate ventilation?"
   },
   {
    "key": "a4c",
    "n": "4c",
    "text": "Do the accommodations have adequate ventilation and/or air conditioning systems if they are located in hot weather zones?"
   }
  ],
  "note": "Minimum recommendation: Sound Transmission Between Sleeping Units 50 dB(A). Based on IBC-----/Sleeping units must provide a resident adjustable, comfortable environment. Refer ISO 7730, ASHRAE 55 (and thermal comfort tool in AWG).Dining facilities shall have a climate controlled environment e.g. HVAC system."
 },
 {
  "key": "a5",
  "title": "Sleeping facilities",
  "items": [
   {
    "key": "a5a",
    "n": "5a",
    "text": "Do the company's sleeping facilities ensure an adequate level of privacy for workers"
   },
   {
    "key": "a5b",
    "n": "5b",
    "text": "Does the company provide the seperate bed and mattress for each worker?"
   },
   {
    "key": "a5c",
    "n": "5c",
    "text": "Does the sleeping facilities area kepts clean and in a good condition to allow workers for proper rest?"
   },
   {
    "key": "a5d",
    "n": "5d",
    "text": "Is there a standard internal area for the room? how much?"
   },
   {
    "key": "a5e",
    "n": "5e",
    "text": "does the maximum number of person are allocated in a single room? How many?"
   },
   {
    "key": "a5f",
    "n": "5f",
    "text": "Does the minimum standard of bed space area provided? How much?"
   },
   {
    "key": "a5h",
    "n": "5h",
    "text": "Does the double-deck bed are used? what is the minimum space between the lower and upper bunk of the bed?"
   },
   {
    "key": "a5i",
    "n": "5i",
    "text": "Does the company provide adequate furniture such as a table, a chair, a mirror, and a bedside light?"
   },
   {
    "key": "a5j",
    "n": "5j",
    "text": "Does the company provide a separate storage cupboards for workers to keep belongings?"
   },
   {
    "key": "a5k",
    "n": "5k",
    "text": "Does the company provide a Separate storage for work boots and other personal protection equipment and tools?"
   }
  ],
  "note": "Minimum recommendation: 1. minimal volume per resident or of minimal floor space.(Single - 6.5 m² to 18.9 m² per person; Shared - 6.0 m² to 9.4 m² per person)"
 },
 {
  "key": "a6",
  "title": "Bathing facilities",
  "items": [
   {
    "key": "a6a",
    "n": "6a",
    "text": "Does the company provide adequate showers and wash basins appropriate to the number of workers? If yes ,And what is standard ratio for shower and wash basin?"
   },
   {
    "key": "a6b",
    "n": "6b",
    "text": "Is the bathing area kept clean and adequately ventilated and lighted?"
   }
  ],
  "note": "Minimum recommendation: 1. Shower Ratio - 1 per 8 persons (Based in IBC guidelines)"
 },
 {
  "key": "a7",
  "title": "Toilet facilities",
  "items": [
   {
    "key": "a7a",
    "n": "7a",
    "text": "Does the company ensure that the number of toilets, urinals, and sinks is appropriate for the number of employees?"
   },
   {
    "key": "a7b",
    "n": "7b",
    "text": "Does the toilet area kept in a clean and fully working condition, and which allows privacy?"
   },
   {
    "key": "a7c",
    "n": "7c",
    "text": "Does the toilet facilities are conveniently located and easily accessible? If yes what is the distance range to washroom and room?"
   },
   {
    "key": "a7d",
    "n": "7d",
    "text": "Does the company provide adequate WC appropriate to the number of workers? If yes ,And what is standard ratio asper number of person?"
   }
  ],
  "note": "Minimum recommendation: 1. Distance To Washroom Facilities - ≤ 20m from the sleeping units"
 },
 {
  "key": "a8",
  "title": "Waste treatment",
  "items": [
   {
    "key": "a8a",
    "n": "8a",
    "text": "Does the company ensure that waste water treatment and solid waste disposal comply with local regulations?"
   },
   {
    "key": "a8b",
    "n": "8b",
    "text": "Is the waste treatment designed to prevent contamination and spread of infections and diseases, as well as the proliferation of mosquitoes, flies, rodents, and other pests?"
   },
   {
    "key": "a8c",
    "n": "8c",
    "text": "Are there Specific containers for rubbish collection ? and are they emptied on a regular basis?"
   },
   {
    "key": "a8d",
    "n": "8d",
    "text": "Do regular Pest extermination, vector control, and disinfection are carried out throughout the living facilities in compliance with local requirements?"
   }
  ],
  "note": "Minimum recommendation: All wastewater must be disposed through on-site or off-site wastewater treatment facilities."
 },
 {
  "key": "a9",
  "title": "Access to water",
  "items": [
   {
    "key": "a9a",
    "n": "9a",
    "text": "Does the accommodation ensure that clean water, both potable and for washing?"
   },
   {
    "key": "a9b",
    "n": "9b",
    "text": "Do accommodation standards comply with 80 to 180 litres per person per day?"
   },
   {
    "key": "a9c",
    "n": "9c",
    "text": "Do you always have access to it to prevent dehydration and other diseases associated with poor hygiene?"
   },
   {
    "key": "a9e",
    "n": "9e",
    "text": "Does the company provide drinking water facilities that meet national/local or WHO drinking water standards?"
   },
   {
    "key": "a9f",
    "n": "9f",
    "text": "Does the company monitor Drinking water quality regularly?"
   },
   {
    "key": "a9g",
    "n": "9g",
    "text": "Do all water tanks used for the storage of drinking water and portable are covers to prevent becoming polluted or contaminated?"
   }
  ],
  "note": "Minimum recommendation: 1. Potable Water - Workers should have easy access to clean, potable water at all times in accordance with W.H.O. and local standards."
 },
 {
  "key": "a10",
  "title": "Leisure, social and telecommunication facilities",
  "items": [
   {
    "key": "a10a",
    "n": "10a",
    "text": "Does the accommodation ensure basic leisure and social facilities for rest and recreation during free time?"
   },
   {
    "key": "a10b",
    "n": "10b",
    "text": "Does the accommodation provides space for religious observance?"
   },
   {
    "key": "a10c",
    "n": "10c",
    "text": "Does the accommodation provides free internet and telephone access to call and spend time with family during free time?"
   },
   {
    "key": "a10e",
    "n": "10e",
    "text": "Does the company provide recreational facilities like exercise equipment, a library, a swimming pool, tennis courts, table tennis, and educational facilities?"
   }
  ],
  "note": "Minimum recommendation: 1. Common Areas- Minimum one common room per shared accommodation block. Tables, chairs and TV"
 },
 {
  "key": "a11",
  "title": "Canteen, cooking, and laundry facilities",
  "items": [
   {
    "key": "a11a",
    "n": "11a",
    "text": "As per the number of workers, does the accommodation provide basic amenities such as a canteen, a kitchen, and laundry facilities?"
   },
   {
    "key": "a11b",
    "n": "11b",
    "text": "Does the company contract with caterers to provide food service?"
   },
   {
    "key": "a11c",
    "n": "11c",
    "text": "Do the Kitchens are provided with facilities to maintain adequate personal hygiene including a sufficient number of washbasins designated for cleaning hands with clean, running water and materials for hygienic drying?"
   },
   {
    "key": "a11e",
    "n": "11e",
    "text": "Do the Places for food preparation designed to permit good food hygiene practices, including protection against contamination between and during food preparation?"
   },
   {
    "key": "a11f",
    "n": "11f",
    "text": "Does the company provide Adequate facilities for washing and drying clothes?if yes what all ?"
   }
  ],
  "note": "Minimum recommendation: 1. NIA / Occupant (m²) in Dining Hall & Mess - Min. of 1.4m² / person (Based in IBC guidelines)"
 },
 {
  "key": "a12",
  "title": "Transportation",
  "items": [
   {
    "key": "a12a",
    "n": "12a",
    "text": "Does the company ensure safe, comfortable, and easily accessible transportation from the housing facility to the worksite?"
   },
   {
    "key": "a12b",
    "n": "12b",
    "text": "Does the company provide transportation to access leisure facilities, banking, or shopping where the housing is remotely located?"
   }
  ]
 }
];


/** ACS Asset Condition Survey (Shell / Artelia): the station assets in the order of the client's report. */
export const ACS_ASSETS = ["MANHOLES AND COVERS", "HARD STAND CONCRETE", "DELIVERY AREA AND VENT PIPES", "Canopy Integrity Upgrade", "DISPENSERS", "BOLLARDS AND U BARS", "Electrical Wiring", "MDB AND OTHER DBs", "Canopy Gutters", "CCTV SYSTEM", "FIRE EXTINGUISHERS", "Fire Alarm SYSTEM", "ATG CONDITION", "BUILDING STRUCTURE", "SIGNAGE & STICKERS", "POSTER FRAME", "MONOLITH STICKERS", "Way In Way Out", "CANOPY SHELL LOGO", "CANOPY FACIA", "RED BAR", "FORECOURT", "UNDER CANOPY LIGHTS (HALOGEN)", "UNDER CANOPY LIGHTS (LED)", "SPREADER BOXES", "LEADER BOARDS", "SERVICE UNITS", "MDU", "POLE LIGHTS (SOLAR)", "POLE LIGHTS (LED)", "HSSE Stickers", "Building & RVI Paint", "Under Canopy (Paint)", "Under Canopy (REPLACEMENT)", "OFFICE AC", "SELECT AC", "Select Chillers", "Air Inflator", "Air Compressor", "KM Sign Board", "Toilets", "TOP Loading", "Card Reader Box", "Branding Items", "Monolith Lights & Columns V Power Lights", "Assembly Point Boards", "Select Shop Foreceiling & Lighting", "Car wash Equipment", "Earthing Upgrade", "EMERGENCY CUT OFF", "ELECTRICITY ROOM", "SELECT COFFEE MACHINES", "SELECT CCTV AND FIRE ALARM", "SELECT SALES COUNTER"];
export const ASSET_CONDITION: TemplateSection[] = [
  { key: 'acs', title: 'Station assets', items: ACS_ASSETS.map((text, i) => ({ key: `acs_${i + 1}`, n: String(i + 1), text })) },
];

export const INSPECTION_TEMPLATE: Record<InspectionKind, TemplateSection[]> = { SITE: SITE_INSPECTION, ACCOMMODATION: ACCOMMODATION_AUDIT, ASSET: ASSET_CONDITION };
export const INSPECTION_LABEL: Record<InspectionKind, string> = { SITE: 'Site HSSE inspection', ACCOMMODATION: 'Worker accommodation audit', ASSET: 'Asset condition survey' };
export const INSPECTION_PREFIX: Record<InspectionKind, string> = { SITE: 'SI', ACCOMMODATION: 'AA', ASSET: 'AC' };

/** Answer choices per kind. The ACS reads them as Good / Bad (Create WO) / Add to MYP (multi-year plan, with a year) / N/A. */
export const ANSWERS_OF: Record<InspectionKind, InspectionAnswer[]> = { SITE: ['OK', 'NOT_OK', 'NA'], ACCOMMODATION: ['OK', 'NOT_OK', 'NA'], ASSET: ['OK', 'NOT_OK', 'FAIR', 'NA'] };
export const answerLabel = (kind: InspectionKind, v: InspectionAnswer) =>
  kind === 'ASSET' ? ({ OK: 'Good', FAIR: 'Add to MYP', NOT_OK: 'Bad (Create WO)', NA: 'N/A' } as const)[v] : ({ OK: 'OK', FAIR: 'Fair', NOT_OK: 'Not OK', NA: 'N/A' } as const)[v];

export const itemsOf = (kind: InspectionKind) => INSPECTION_TEMPLATE[kind].flatMap((s) => s.items);

/** Artelia staff: the HSSE & Artelia Manager and PM / ROMs. */
export const isArteliaStaff = (u?: Pick<User, 'role'> | null) => !!u && (u.role === 'ARTELIA_MANAGER' || u.role === 'ROM' || u.role === 'ADMIN');
/** Contractor Manager (L3) or an appointed HSSE Focal: their company. */
export const l3Company = (u?: User | null) => (u?.hsseFocal?.active ? u.hsseFocal.company : u?.role === 'COMPANY_MANAGER' ? u.company : undefined);

/** Who may carry out each kind of inspection. */
export function canInspect(u: User | null | undefined, kind: InspectionKind) {
  if (!u) return false;
  if (kind === 'ACCOMMODATION' || kind === 'ASSET') return isArteliaStaff(u);
  return isArteliaStaff(u) || !!l3Company(u);
}

/** Who sees an inspection: the inspector, Artelia HSSE (and admin), and the inspected company's Contractor Manager / HSSE Focal. */
export function canSeeInspection(u: User | null | undefined, i: Inspection) {
  if (!u) return false;
  if (u.role === 'ADMIN' || u.role === 'ARTELIA_MANAGER' || i.inspectorId === u.id) return true;
  const co = l3Company(u);
  return !!co && i.company === co;
}

export const openActions = (i: Inspection) => i.actions.filter((a) => !a.done);
export const overdue = (a: { done: boolean; dueAt?: string }, now = Date.now()) => !a.done && !!a.dueAt && new Date(a.dueAt).getTime() < now;
export const ROLES_THAT_INSPECT: Role[] = ['ADMIN', 'ARTELIA_MANAGER', 'ROM', 'COMPANY_MANAGER', 'APPROVER', 'STATION', 'APPLICANT', 'TRAINEE'];

/** Worker welfare grievance categories. */
export const GRIEVANCE_CATEGORIES = [
  'Accommodation',
  'Food and drinking water',
  'Wages and payments',
  'Working hours and rest',
  'Heat stress and working conditions',
  'Toilets and hygiene',
  'Transport',
  'Health and medical care',
  'Passport or documents held',
  'Harassment, abuse or discrimination',
  'Other',
];
