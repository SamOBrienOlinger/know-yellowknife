// Independent planning guides. Source checks are web-document checks, not site inspections.
export const checkedAt = '2026-12-12';

export const guideSources = {
  museum: {
    title: 'Visit Us', publisher: 'Prince of Wales Northern Heritage Centre (GNWT)',
    url: 'https://www.pwnhc.ca/en/visit', checkedAt,
    verifiedFacts: ['4750 48th Street', 'Free admission and parking', 'Published regular opening pattern', 'Entrance ramp, automatic door buttons, accessible washrooms, gallery seating and two loan wheelchairs']
  },
  attractions: {
    title: 'Art and Attractions', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/culture-and-heritage/art-and-attractions', checkedAt,
    verifiedFacts: ['Bush Pilots Monument is in Old Town', 'Views over Great Slave Lake, Back Bay and the skyline', 'Winding wooden staircase on a six-storey hill']
  },
  trails: {
    title: 'Trails and Hiking', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/trails-parks-and-playgrounds/trails-and-hiking', checkedAt,
    verifiedFacts: ['Eastern side of McMahon Frame Lake Trail closest to the city is paved', 'Other city trails can include rock outcrops, marsh areas, bridges and boardwalks', 'City links to its trail map']
  },
  transit: {
    title: 'Bus Routes and Schedules', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/transit/routes-and-schedules', checkedAt,
    verifiedFacts: ['Regular service approximately 7 am–7:45 pm Monday–Saturday', 'No service Sundays or statutory holidays', 'City links routes, map and live tracking']
  },
  fares: {
    title: 'Fares', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/transit/fares', checkedAt,
    verifiedFacts: ['Published single cash fare $2', 'Exact change required', 'Children 12 and under free with a fare-paying parent or guardian, maximum four children']
  },
  hazards: {
    title: 'Current Environmental Hazards', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/current-environmental-hazards', checkedAt,
    verifiedFacts: ['City directs wildlife, spills and pollution questions to GNWT', 'Links GNWT advice about arsenic in surrounding lakes and harvesting areas; not a live weather or trail-status feed']
  },
  engagement: {
    title: 'Public Engagement', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/public-engagement', checkedAt,
    verifiedFacts: ['Separates Open for Public Input from ongoing projects whose public input has closed, and past projects', 'Ongoing projects can include What We Heard reports and next steps']
  },
  council: {
    title: 'Council Meetings and Agendas', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/council-meetings-and-agendas', checkedAt,
    verifiedFacts: ['Governance and Priorities Committee reviews matters in detail before Council', 'Regular and special meeting information is published by the City']
  },
  calendar: {
    title: 'Council Calendar and Livestream', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/council-meetings-and-agendas/council-calendar-and-livestream', checkedAt,
    verifiedFacts: ['Meeting entries and List view link to agendas, recordings and related documents', 'Recordings normally available within one business day', 'Ad Hoc Committee meetings not webcast']
  },
  present: {
    title: 'Present to Council', publisher: 'City of Yellowknife',
    url: 'https://www.yellowknife.ca/council-meetings-and-agendas/present-to-council', checkedAt,
    verifiedFacts: ['Requests to speak about an existing agenda item accepted up to noon on meeting day', 'City Clerk phone (867) 920-5602', 'Ordinary presentations limited to five minutes plus questions', 'New matters require a written request', 'Public hearings have separate rules and submission deadlines', 'Public hearing submissions become public record']
  }
};

const sources = (...keys) => keys.map(key => guideSources[key]);
const busPlanning = 'If using City Transit, plan both directions with its current route map. Published regular service is about 7 am–7:45 pm Monday–Saturday; there is no Sunday or statutory-holiday service. Single cash fare is $2, exact change. A stop-to-entrance accessible route has not been verified.';
const outdoorStatus = 'Source information only; this is not a surveyed route or a live conditions report. Confirm conditions and your access requirements before setting out. Remain on public routes; this guide gives no permission to enter community, private or restricted land.';

export const visitorGuides = [
  {
    id: 'heritage-centre', kind: 'visit', title: 'Explore the Northern Heritage Centre',
    cardMeta: '45–90 minute visit · Indoors',
    summary: 'An indoor starting point for the histories, cultures and collections of the Northwest Territories, beside Frame Lake.',
    estimatedTime: 'Suggested planning allowance: 45–90 minutes inside, excluding travel. This is our editorial suggestion, not an operator-published duration; the visit is self-paced.',
    planningTime: 'Allow about 5 minutes to check the operator page, plus any time needed to arrange access support.',
    distance: 'One venue at 4750 48th Street. Walking distances inside the museum are not published.',
    season: 'Indoor, with regular year-round hours; holiday exceptions apply.',
    transport: 'The museum publishes free on-site parking and a drop-off/pick-up area at its entrance. ' + busPlanning,
    cost: 'Admission and museum parking are free; donations welcome. Transport costs are separate.',
    hours: 'Published regular hours: Thursday 10 am–8:30 pm; Tuesday, Wednesday, Friday, Saturday and Sunday 10 am–5 pm; closed Monday. The operator also lists last-Saturday and statutory-holiday exceptions. Confirm your date with the museum before travelling.',
    accessibility: 'The operator lists entrance ramp, handrails and automatic door buttons; gallery seating; wide exhibit pathways; ramps and handrails in hallways; wheelchair-accessible washrooms on both floors; two wheelchairs in the lobby; accessible parking. Availability and your complete arrival route have not been independently checked.',
    responsibleBody: 'Prince of Wales Northern Heritage Centre, Government of the Northwest Territories.',
    eligibility: 'Public museum visit. Confirm arrangements with the museum for groups or specific access support.',
    deadline: 'No single booking deadline is published for an individual visit. Check operator notices and current opening hours.',
    officialDestination: { label: 'Plan your museum visit', url: guideSources.museum.url },
    steps: [
      { title: 'Check the visit page', body: 'Confirm opening on your chosen day and ask the museum about any access support you need.', url: guideSources.museum.url, label: 'Hours, access and directions' },
      { title: 'Choose your arrival', body: 'Use the museum address and parking/drop-off information. If taking the bus, check the return service as well.', url: guideSources.transit.url, label: 'Official bus routes' },
      { title: 'Learn at your pace', body: 'Explore the exhibitions and follow credited sources and voices. Museum interpretation is one introduction; Indigenous governments and organizations speak for themselves.' }
    ],
    whatHappensNext: 'You visit independently; Know Yellowknife does not book, provide admission or arrange access support.',
    sources: sources('museum', 'transit', 'fares'),
    statusNote: 'Web sources checked 12 December 2026. Hours can change. Published last-Saturday date examples appear out of step with this review year, so no dated examples are reproduced.',
    image: { src: 'assets/images/visitor-heritage-centre.jpg', alt: 'Prince of Wales Northern Heritage Centre beside Frame Lake, photographed in 2008.', credit: 'WinterCity296 / WinterforceMedia · public domain', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Prince_of_Wales_Museum_Yellowknife_Northwest_Territories_Canada_15A.jpg', creatorUrl: 'https://commons.wikimedia.org/wiki/User:WinterCity296', licenseUrl: 'https://commons.wikimedia.org/wiki/Template:PD-self', photographedAt: '2008-06-13' }
  },
  {
    id: 'old-town-lookout', kind: 'visit', title: 'Consider the Old Town lookout',
    cardMeta: '15–30 minute visit · Stairs',
    summary: 'Find out whether the Bush Pilots Monument suits your visit before committing to its staircase.',
    estimatedTime: 'Suggested planning allowance: 15–30 minutes on site, excluding travel, if the staircase suits you. This is our editorial suggestion, not a measured route time or City-published duration. Take the time you need.',
    planningTime: 'Read the official description and confirm the details needed for your access requirements before deciding to visit.',
    distance: 'No measured approach or stair-route distance is published on the source checked. Use the official map and confirm locally.',
    season: 'Outdoor. No seasonal opening guarantee is published on the source checked; confirm conditions before travel.',
    transport: busPlanning + ' No verified stop-to-monument walking route, parking availability or taxi fare is supplied here.',
    cost: 'An admission charge is not stated on the City page; confirm locally. Travel and any purchases are separate.',
    hours: 'Opening/closure hours are not published on the City attractions page. Confirm locally before setting out.',
    accessibility: 'The City describes a winding wooden staircase on a six-storey hill. This is a significant stair barrier. A step-free route, accessible viewing alternative, toilets and resting places are not verified; ask locally or choose the museum instead.',
    responsibleBody: 'City of Yellowknife publishes the monument information. Confirm site conditions and access with the City.',
    eligibility: 'An independent public-attraction visit, subject to current site access. This guide grants no access to nearby private, Indigenous or restricted land.',
    deadline: 'No booking deadline is published on the source checked; confirm local access and conditions.',
    officialDestination: { label: 'Read the City’s monument information', url: guideSources.attractions.url },
    steps: [
      { title: 'Decide whether stairs work for you', body: 'Read the City description before making this your destination. Choose the indoor museum option if an unverified stair route does not suit you.', url: guideSources.attractions.url, label: 'Official attraction details' },
      { title: 'Check conditions and your return', body: 'Check local weather, site notices and transport before setting out. The City’s environmental page links longer-term hazard advice; it is not a live trail or weather report.', url: guideSources.hazards.url, label: 'Official environmental information' },
      { title: 'Visit respectfully', body: 'Use public routes, observe site notices and respect nearby homes, working waterfront activity and private property.' }
    ],
    whatHappensNext: 'You decide whether to visit independently. No guided tour, monitored route or access assistance is provided by this site.',
    sources: sources('attractions', 'transit', 'fares', 'hazards'),
    statusNote: outdoorStatus,
    image: { src: 'assets/images/visitor-yellowknife-skyline.jpg', alt: 'Yellowknife skyline in winter, photographed in 2022; contextual city photograph, not a route view.', credit: 'Quintin Soloviev · CC BY 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Yellowknife,_Northwest_Territories.jpg', creatorUrl: 'https://commons.wikimedia.org/wiki/User:Quintinsoloviev', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', photographedAt: '2022-11-04' }
  },
  {
    id: 'frame-lake', kind: 'visit', title: 'Plan a short Frame Lake outing',
    cardMeta: 'Choose your distance · Outdoors',
    summary: 'Use the City’s trail information to choose a manageable section rather than assume the whole lakeside loop is paved.',
    estimatedTime: 'Choose your own out-and-back turnaround time. No duration is published on the City page checked.',
    planningTime: 'Allow about 5–10 minutes to read the trail information and inspect the official map; allow longer to confirm access and current conditions.',
    distance: 'A measured route length for this suggested outing is not published. This guide does not prescribe or verify a complete lake circuit.',
    season: 'Outdoor; confirm current surface and weather conditions. Paved does not mean clear of snow or ice.',
    transport: busPlanning + ' Trailhead-to-stop distances and a continuous accessible approach have not been verified.',
    cost: 'The City trail page does not state an admission fee. Confirm locally; transport is separate.',
    hours: 'Trail opening or closure hours are not published on the source checked; check local notices.',
    accessibility: 'The City identifies the eastern side of McMahon Frame Lake Trail nearest the city as paved. It also warns that city trails can cross rock outcrops, marshes, bridges and boardwalks. Grades, cross-slopes, curb access, toilets, benches and winter maintenance for a complete route are not verified.',
    responsibleBody: 'City of Yellowknife, the publisher of the trail information and official trail map.',
    eligibility: 'Public trail planning, subject to current access and conditions. Use public paths and comply with local notices.',
    deadline: 'No booking deadline published; confirm current access before travel.',
    officialDestination: { label: 'Open the City’s trail information', url: guideSources.trails.url },
    steps: [
      { title: 'Choose a section on the official map', body: 'Start with the City trail page and its map link. Decide on a turnaround point appropriate for your needs; do not assume a fully paved loop.', url: guideSources.trails.url, label: 'Trails and official map link' },
      { title: 'Check surfaces, weather and return travel', body: 'Confirm the details needed for your mobility and access needs locally, including current weather and surface conditions. The City’s environmental page links longer-term hazard advice; it does not verify this route.', url: guideSources.hazards.url, label: 'Official environmental information' },
      { title: 'Keep an indoor alternative', body: 'If surfaces or conditions do not suit you, check the Northern Heritage Centre’s hours and access information instead.', url: guideSources.museum.url, label: 'Museum visit information' }
    ],
    whatHappensNext: 'You choose and undertake your own outing. This site does not provide navigation, a surveyed accessible trail or live trail monitoring.',
    sources: sources('trails', 'transit', 'fares', 'hazards', 'museum'),
    statusNote: outdoorStatus
  }
];

export const civicGuides = [
  {
    id: 'find-consultations', kind: 'participate', title: 'Find a City consultation',
    cardMeta: 'About 5 minutes to find an opportunity',
    summary: 'Find a municipal project accepting input, understand its scope and use the City’s own response channel.',
    estimatedTime: 'Self-paced. Read the project and its background before deciding whether to respond.',
    planningTime: 'Allow about 5 minutes to identify a relevant project; reading its background and preparing a response will take longer.',
    distance: 'Online starting point; any in-person location is specific to the project.',
    season: 'Available whenever the City publishes an engagement opportunity.',
    transport: 'Not needed to read the project online. For an in-person event, confirm its venue, access and return transport.',
    cost: 'No participation cost is stated on the engagement index. Check each event’s instructions.',
    hours: 'Online project information is available at the official destination; event and response times vary.',
    accessibility: 'Format, language support and accommodations are project-specific. Ask the City using the contact on the official project page; the engagement index lists (867) 920-5600. A fully accessible submission channel has not been independently verified.',
    responsibleBody: 'City of Yellowknife for its municipal engagement projects. These are separate from Indigenous governments’ own governance and consultation processes.',
    eligibility: 'Check the project’s audience and participation rules. This independent guide does not decide eligibility or represent the City or any Indigenous government.',
    deadline: 'There is no single closing date. Open the official project page for its current deadline and time zone. This guide does not list any individual consultation as currently open.',
    officialDestination: { label: 'Find official City engagement projects', url: guideSources.engagement.url },
    steps: [
      { title: 'Start with “Open for Public Input”', body: 'The City separates open opportunities from ongoing projects whose public input has closed and completed projects.', url: guideSources.engagement.url, label: 'City engagement index' },
      { title: 'Read who, what and when', body: 'On the project page, check the affected area, responsible team, intended participants, background, deadline and submission method. Ask the City if any of these are unclear.' },
      { title: 'Respond through the official channel', body: 'Use the City’s linked survey, event or contact. Explain your experience and the change you would like considered. Read the privacy notice before sharing personal information.' },
      { title: 'Return for the outcome', body: 'Follow project updates, any “What We Heard” report and the published next steps. A closed survey does not necessarily mean a final decision has been made.' }
    ],
    whatHappensNext: 'The City considers input through its stated process. A response is not a vote, an individual service request or a guarantee of a particular decision. Know Yellowknife receives no submission.',
    sources: sources('engagement'),
    statusNote: 'Official guidance checked 12 December 2026. Deadlines and project status remain on the City’s site; no old survey date is carried forward.'
  },
  {
    id: 'understand-council', kind: 'participate', title: 'Follow a Council decision',
    cardMeta: 'About 5–10 minutes to find a meeting',
    summary: 'Find an agenda, watch a meeting and understand the different route for requesting to speak.',
    estimatedTime: 'Start with the relevant agenda item. Meeting and presentation preparation times vary.',
    planningTime: 'Allow about 5–10 minutes to find a meeting and agenda item; reading reports or preparing to speak will take longer.',
    distance: 'Online viewing is available for webcast meetings. In-person meetings use the location in the official calendar.',
    season: 'Use the current City calendar; special meetings and schedule changes can occur.',
    transport: 'No travel needed for a webcast. If attending in person, confirm the venue and your return journey.',
    cost: 'A viewing or participation fee is not stated on the pages checked. Transport and any materials are separate.',
    hours: 'Confirm the specific meeting’s start and venue in the official calendar instead of relying on a recurring time.',
    accessibility: 'The City offers a livestream and recordings; Ad Hoc Committee meetings are not webcast. Captions, hearing support, accessible seating and a step-free arrival route were not verified. Ask the City Clerk about your access requirements before attending.',
    responsibleBody: 'City of Yellowknife Council and Office of the City Clerk; municipal jurisdiction only.',
    eligibility: 'Watching and requesting to speak are different. The City says anyone wishing to speak on an existing agenda item may request to do so. New matters and statutory public hearings have separate rules; confirm the correct process with the Clerk.',
    deadline: 'For an existing agenda item, the City publishes noon on meeting day as the speaking-request deadline. New matters require a written request. Statutory public hearings have different written and verbal submission deadlines: use the current official instructions and confirm with the Clerk.',
    officialDestination: { label: 'Open agendas, calendar and livestream', url: guideSources.calendar.url },
    steps: [
      { title: 'Find the meeting and agenda', body: 'Use the calendar or its List view to open the meeting’s agenda and related documents. The Governance and Priorities Committee reviews matters in detail before Council.', url: guideSources.calendar.url, label: 'Official meeting calendar' },
      { title: 'Choose watching or speaking', body: 'Watching a webcast is not a request to speak. To present, read the City’s instructions and contact the City Clerk at (867) 920-5602 about the relevant process.', url: guideSources.present.url, label: 'Official presentation rules' },
      { title: 'Prepare a focused request if presenting', body: 'Ordinary presentations are limited to five minutes plus questions. State the issue and the action requested. Supporting materials must be supplied in advance for agenda distribution. Public hearing submissions can become public record, including personal details; read the City’s notice.' },
      { title: 'Check the record afterwards', body: 'The City says recordings are normally available within one business day. Return to the agenda item and subsequent records to see whether Council decided, referred the issue or took another step.', url: guideSources.calendar.url, label: 'Meeting records and recordings' }
    ],
    whatHappensNext: 'Council may decide, refer a matter to staff or a committee, receive a notice of motion or take no further action. Presenting does not guarantee a decision or an outcome. This site does not submit a request to the Clerk.',
    sources: sources('council', 'calendar', 'present'),
    statusNote: 'Official guidance checked 12 December 2026. Confirm current deadlines and arrangements directly; this is an independent introduction, not procedural advice from the City.'
  }
];
