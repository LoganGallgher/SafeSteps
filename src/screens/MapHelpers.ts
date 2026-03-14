import { ensureDatabaseReady } from '../database/DatabaseInit';

export type ResourceType =
    | 'hospital'
    | 'shelter'
    | 'fire_station'
    | 'police'
    | 'water_station'
    | 'evacuation_center'
    | 'school';

export interface Resource {
    id: string;
    name: string;
    type: ResourceType;
    address: string;
    phone: string;
    latitude: number;
    longitude: number;
    hours: string;
    services: string[];
    distanceKm?: number;
}

const SAMPLE_RESOURCES: Resource[] = [
    // Singapore Hospitals
    {
        id: 'res_1',
        name: 'Singapore General Hospital',
        type: 'hospital',
        address: '1 Outram Road, Singapore 169608',
        phone: '6222 3322',
        latitude: 1.2924,
        longitude: 103.8378,
        hours: '24/7',
        services: ['Emergency services', 'X-ray', 'Surgery', 'ICU'],
    },
    {
        id: 'res_2',
        name: 'Tan Tock Seng Hospital',
        type: 'hospital',
        address: '11 Jalan Tan Tock Seng, Singapore 308433',
        phone: '6356 5000',
        latitude: 1.3145,
        longitude: 103.8547,
        hours: '24/7',
        services: ['Emergency services', 'Trauma center', 'ICU'],
    },
    {
        id: 'res_3',
        name: 'National University Hospital',
        type: 'hospital',
        address: '5 Lower Kent Ridge Road, Singapore 119074',
        phone: '6779 5555',
        latitude: 1.3053,
        longitude: 103.7743,
        hours: '24/7',
        services: ['Emergency services', 'Cardiac care', 'Oncology'],
    },
    // Singapore Fire Stations
    {
        id: 'res_4',
        name: 'Singapore Civil Defence Force - HQ',
        type: 'fire_station',
        address: '91 Ubi Avenue 4, Singapore 408623',
        phone: '911',
        latitude: 1.3353,
        longitude: 103.8969,
        hours: '24/7',
        services: ['Fire response', 'Rescue operations', 'Emergency preparedness'],
    },
    {
        id: 'res_5',
        name: 'Fire Station - Clementi',
        type: 'fire_station',
        address: '271 Clementi Avenue 4, Singapore 129743',
        phone: '911',
        latitude: 1.3453,
        longitude: 103.7653,
        hours: '24/7',
        services: ['Fire response', 'Emergency response'],
    },
    {
        id: 'res_6',
        name: 'Fire Station - Outram',
        type: 'fire_station',
        address: '69 Outram Road, Singapore 169056',
        phone: '911',
        latitude: 1.2945,
        longitude: 103.8369,
        hours: '24/7',
        services: ['Fire response', 'Emergency response'],
    },
    // Singapore Police
    {
        id: 'res_7',
        name: 'Police Cantonment Complex',
        type: 'police',
        address: '391A New Bridge Road, Singapore 059818',
        phone: '1800 226 5555',
        latitude: 1.3039,
        longitude: 103.8406,
        hours: '24/7',
        services: ['Emergency reports', 'Crime reporting'],
    },
    // Singapore Evacuation Centers
    {
        id: 'res_8',
        name: 'ITE National Centre - Bukit Timah',
        type: 'evacuation_center',
        address: '1 Bukit Timah Road, Singapore 229877',
        phone: '6452 7600',
        latitude: 1.3333,
        longitude: 103.7833,
        hours: '24 Hour Emergency Capacity',
        services: ['Emergency shelter', 'Medical support'],
    },
    {
        id: 'res_9',
        name: 'Changi Exhibition Centre',
        type: 'evacuation_center',
        address: '1 Expo Drive, Singapore 486150',
        phone: '6545 7777',
        latitude: 1.3353,
        longitude: 103.9700,
        hours: '24 Hour Emergency Capacity',
        services: ['Large scale shelter', 'Emergency coordination'],
    },
    // Singapore Schools (as additional shelters)
    {
        id: 'res_10',
        name: 'Singapore Chinese Girls School',
        type: 'school',
        address: '65 Joo Chiat Road, Singapore 427423',
        phone: '6345 1571',
        latitude: 1.3180,
        longitude: 103.8900,
        hours: '7am - 9pm',
        services: ['Emergency shelter', 'Community support'],
    },
    // Water Distribution
    {
        id: 'res_11',
        name: 'PUB Water Treatment Plant',
        type: 'water_station',
        address: 'Various locations, Singapore',
        phone: '1800 225 5782',
        latitude: 1.3502,
        longitude: 103.8298,
        hours: '24/7',
        services: ['Water supply', 'Emergency water distribution'],
    },
    // Shelters
    {
        id: 'res_12',
        name: 'Red Crescent Society Singapore',
        type: 'shelter',
        address: '15 Penang Road, Singapore 238480',
        phone: '6299 7833',
        latitude: 1.2956,
        longitude: 103.8542,
        hours: '24/7',
        services: ['Disaster relief', 'Emergency shelter', 'Medical support'],
    },
];

const toNumber = (value: any): number => (typeof value === 'number' ? value : Number(value));

const seedResources = async (db: any) => {
    for (const resource of SAMPLE_RESOURCES) {
        await db.runAsync(
            `INSERT OR IGNORE INTO local_resources_table
            (resource_id, resource_name, resource_type, location_address, phone_number, latitude, longitude)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                resource.id,
                resource.name,
                resource.type,
                resource.address,
                resource.phone,
                resource.latitude,
                resource.longitude,
            ]
        );
        await db.runAsync(
            `INSERT OR REPLACE INTO local_resource_details_table
            (resource_id, hours, services_json)
            VALUES (?, ?, ?)`,
            [resource.id, resource.hours, JSON.stringify(resource.services)]
        );
    }
};

export const calculateDistanceKm = (
    from: { latitude: number; longitude: number },
    to: { latitude: number; longitude: number }
): number => {
    const toRad = (value: number) => (value * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(to.latitude - from.latitude);
    const dLon = toRad(to.longitude - from.longitude);
    const lat1 = toRad(from.latitude);
    const lat2 = toRad(to.latitude);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const hydrateResource = (row: any, detailsMap: Map<string, { hours: string; services: string[] }>): Resource => {
    const details = detailsMap.get(row.resource_id) || { hours: 'N/A', services: [] };
    return {
        id: row.resource_id,
        name: row.resource_name,
        type: row.resource_type as ResourceType,
        address: row.location_address,
        phone: row.phone_number,
        latitude: toNumber(row.latitude),
        longitude: toNumber(row.longitude),
        hours: details.hours,
        services: details.services,
    };
};

export const getResources = async (): Promise<Resource[]> => {
    const db = await ensureDatabaseReady();

    const countResult = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM local_resources_table`
    );
    if (!countResult || countResult.count === 0) {
        await seedResources(db);
    }

    const resources = await db.getAllAsync<any>(
        `SELECT * FROM local_resources_table ORDER BY resource_name`
    );
    const detailsRows = await db.getAllAsync<any>(
        `SELECT resource_id, hours, services_json FROM local_resource_details_table`
    );
    const detailsMap = new Map(
        detailsRows.map((row: any) => [
            row.resource_id,
            { hours: row.hours || 'N/A', services: row.services_json ? JSON.parse(row.services_json) : [] },
        ])
    );

    return resources.map((row: any) => hydrateResource(row, detailsMap));
};

export const getResourcesByType = async (type: ResourceType): Promise<Resource[]> => {
    const db = await ensureDatabaseReady();
    const resources = await db.getAllAsync<any>(
        `SELECT * FROM local_resources_table WHERE resource_type = ? ORDER BY resource_name`,
        [type]
    );
    const detailsRows = await db.getAllAsync<any>(
        `SELECT resource_id, hours, services_json FROM local_resource_details_table`
    );
    const detailsMap = new Map(
        detailsRows.map((row: any) => [
            row.resource_id,
            { hours: row.hours || 'N/A', services: row.services_json ? JSON.parse(row.services_json) : [] },
        ])
    );

    return resources.map((row: any) => hydrateResource(row, detailsMap));
};

export const searchResources = async (keyword: string): Promise<Resource[]> => {
    const db = await ensureDatabaseReady();
    const like = `%${keyword.toLowerCase()}%`;
    const resources = await db.getAllAsync<any>(
        `SELECT * FROM local_resources_table
        WHERE LOWER(resource_name) LIKE ? OR LOWER(location_address) LIKE ?
        ORDER BY resource_name`,
        [like, like]
    );
    const detailsRows = await db.getAllAsync<any>(
        `SELECT resource_id, hours, services_json FROM local_resource_details_table`
    );
    const detailsMap = new Map(
        detailsRows.map((row: any) => [
            row.resource_id,
            { hours: row.hours || 'N/A', services: row.services_json ? JSON.parse(row.services_json) : [] },
        ])
    );

    return resources.map((row: any) => hydrateResource(row, detailsMap));
};

export const getResourceById = async (resourceId: string): Promise<Resource | null> => {
    const db = await ensureDatabaseReady();
    const row = await db.getFirstAsync<any>(
        `SELECT * FROM local_resources_table WHERE resource_id = ?`,
        [resourceId]
    );
    if (!row) return null;

    const detailsRow = await db.getFirstAsync<any>(
        `SELECT hours, services_json FROM local_resource_details_table WHERE resource_id = ?`,
        [resourceId]
    );

    const detailsMap = new Map([
        [
            row.resource_id,
            {
                hours: detailsRow?.hours || 'N/A',
                services: detailsRow?.services_json ? JSON.parse(detailsRow.services_json) : [],
            },
        ],
    ]);

    return hydrateResource(row, detailsMap);
};

export const getResourceDistance = async (
    userLocation: { latitude: number; longitude: number },
    resourceId: string
): Promise<number | null> => {
    const resource = await getResourceById(resourceId);
    if (!resource) return null;
    return calculateDistanceKm(userLocation, { latitude: resource.latitude, longitude: resource.longitude });
};
