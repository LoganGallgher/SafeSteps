import { ensureDatabaseReady } from '../database/DatabaseInit';
import { Guide, GuideCategory } from '../types/guides';

export const getAllGuides = async (): Promise<Guide[]> => {
    try {
        const db = await ensureDatabaseReady();
        const guides = await db.getAllAsync<Guide>(`
            SELECT guide_id, guide_title as title, category, read_time, icon, preview, is_bookmarked, updated_at as last_updated
            FROM offline_guides_table ORDER BY is_bookmarked DESC, category, guide_title
        `);
        return guides || [];
    } catch (error) {
        console.error('[GuidesHelpers] Error:', error);
        throw error;
    }
};

export const getGuidesByCategory = async (category: GuideCategory): Promise<Guide[]> => {
    try {
        const db = await ensureDatabaseReady();
        const guides = await db.getAllAsync<Guide>(`
            SELECT guide_id, guide_title as title, category, read_time, icon, preview, is_bookmarked, updated_at as last_updated
            FROM offline_guides_table WHERE category = ? ORDER BY is_bookmarked DESC, guide_title
        `, [category]);
        return guides || [];
    } catch (error) {
        console.error('[GuidesHelpers] Error:', error);
        throw error;
    }
};

export const getGuideContent = async (guideId: string): Promise<{ guide_id: string; title: string; category: string; content: string; is_bookmarked: number } | null> => {
    try {
        const db = await ensureDatabaseReady();
        const guide = await db.getFirstAsync<{ guide_id: string; title: string; category: string; content: string; is_bookmarked: number }>(`
            SELECT guide_id, guide_title as title, category, guide_content as content, is_bookmarked
            FROM offline_guides_table WHERE guide_id = ?
        `, [guideId]);
        return guide || null;
    } catch (error) {
        console.error('[GuidesHelpers] Error:', error);
        throw error;
    }
};

export const searchGuides = async (keyword: string): Promise<Guide[]> => {
    try {
        const db = await ensureDatabaseReady();
        const searchTerm = `%${keyword}%`;
        const guides = await db.getAllAsync<Guide>(`
            SELECT guide_id, guide_title as title, category, read_time, icon, preview, is_bookmarked, updated_at as last_updated
            FROM offline_guides_table
            WHERE guide_title LIKE ? OR guide_content LIKE ? OR category LIKE ? OR preview LIKE ?
            ORDER BY is_bookmarked DESC, guide_title
        `, [searchTerm, searchTerm, searchTerm, searchTerm]);
        return guides || [];
    } catch (error) {
        console.error('[GuidesHelpers] Error:', error);
        throw error;
    }
};

export const toggleBookmark = async (guideId: string): Promise<void> => {
    try {
        const db = await ensureDatabaseReady();
        await db.runAsync(`UPDATE offline_guides_table SET is_bookmarked = CASE WHEN is_bookmarked = 1 THEN 0 ELSE 1 END WHERE guide_id = ?`, [guideId]);
    } catch (error) {
        console.error('[GuidesHelpers] Error:', error);
        throw error;
    }
};

export const getBookmarkedGuides = async (): Promise<Guide[]> => {
    try {
        const db = await ensureDatabaseReady();
        const guides = await db.getAllAsync<Guide>(`
            SELECT guide_id, guide_title as title, category, read_time, icon, preview, is_bookmarked, updated_at as last_updated
            FROM offline_guides_table WHERE is_bookmarked = 1 ORDER BY guide_title
        `);
        return guides || [];
    } catch (error) {
        console.error('[GuidesHelpers] Error:', error);
        throw error;
    }
};

export const seedGuides = async (): Promise<void> => {
    try {
        const db = await ensureDatabaseReady();
        const existingCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM offline_guides_table');
        if (existingCount && existingCount.count > 0) {
            console.log('[GuidesHelpers] Guides already seeded');
            return;
        }

        const guides = [
            {
                guide_id: 'flood-001', guide_title: 'Flood Safety Guide', category: 'Flood', read_time: 8, icon: 'water',
                preview: 'Essential steps to protect yourself and your family during flooding events',
                guide_content: `# Flood Safety Guide\n\n## BEFORE A FLOOD\n\n### Prepare Your Home\n• Install check valves in building sewer traps\n• Construct barriers to stop floodwater\n• Seal basement walls with waterproofing\n• Clear gutters and downspouts\n• Anchor fuel tanks\n\n### Create Evacuation Plan\n• Know evacuation routes\n• Have multiple routes planned\n• Identify safe shelters\n• Plan for pets\n\n### Emergency Supplies\n□ Water (1 gallon per person per day for 3 days)\n□ Non-perishable food\n□ Battery-powered radio\n□ Flashlights\n□ First aid kit\n□ Important documents in waterproof container\n□ Life jackets\n\n⚠️ WARNING: Never ignore evacuation orders.\n\n## DURING A FLOOD\n\n1. Move to higher ground IMMEDIATELY\n2. Never walk, swim, or drive through flood waters\n3. Stay away from power lines\n4. Listen to emergency broadcasts\n5. If trapped, go to highest level\n6. Signal for help\n\n❌ DON'T drive through flooded areas\n❌ DON'T touch electrical equipment if wet\n❌ DON'T return home until safe\n\n## AFTER A FLOOD\n\n1. Wait for official all-clear\n2. Enter carefully - check for structural damage\n3. Document damage with photos\n4. Clean and disinfect everything\n5. Avoid flood water (contaminated)\n6. Contact insurance company`
            },
            {
                guide_id: 'earthquake-001', guide_title: 'Earthquake Survival Guide', category: 'Earthquake', read_time: 10, icon: 'warning',
                preview: 'How to protect yourself before, during, and after an earthquake',
                guide_content: `# Earthquake Survival Guide\n\n## BEFORE AN EARTHQUAKE\n\n### Secure Your Space\n• Anchor heavy furniture to walls\n• Store heavy objects on lower shelves\n• Secure hanging items\n• Repair electrical wiring and gas connections\n• Secure water heater\n\n### Identify Safe Spots\n✓ Sturdy desks or tables\n✓ Interior walls away from windows\n✓ Doorways with strong lintels\n✗ AVOID: Near windows, mirrors, tall furniture\n\n### Emergency Supplies\n□ Water (1 gallon per person per day)\n□ Non-perishable food\n□ Battery/hand-crank radio\n□ Flashlights and batteries\n□ First aid kit\n□ Whistle\n□ Dust masks\n□ Wrench/pliers\n\n## DURING AN EARTHQUAKE\n\n**DROP ➜ COVER ➜ HOLD ON**\n\n### 1. DROP\nDrop to hands and knees immediately\n\n### 2. COVER\nTake cover under sturdy desk or table\nCover head/neck with arms\n\n### 3. HOLD ON\nHold on to shelter\nStay covered until shaking stops\n\n⚠️ DO NOT run outside during shaking\n\n### Special Situations\n\n**IF INDOORS:** Stay inside until shaking stops\n**IF IN BED:** Stay there, cover head with pillow\n**IF OUTDOORS:** Move away from buildings\n**IF IN VEHICLE:** Pull over, stop, stay inside\n**IF TRAPPED:** Don't light matches, cover mouth, tap on pipe, use whistle\n\n## AFTER AN EARTHQUAKE\n\n1. Check yourself for injuries\n2. Check for hazards (gas leaks, electrical damage)\n3. Inspect your home for damage\n4. Expect aftershocks\n5. Listen to battery radio\n6. Help injured if safe\n\n✓ Turn off utilities if damaged\n✓ Clean up spilled medicines\n✓ Stay away from damaged areas\n❌ Don't use matches/lighters\n❌ Don't use vehicle unless emergency`
            },
            {
                guide_id: 'hurricane-001', guide_title: 'Hurricane Preparedness', category: 'Hurricane', read_time: 12, icon: 'storm',
                preview: 'Complete guide to preparing for and surviving hurricane conditions',
                guide_content: `# Hurricane Preparedness Guide\n\n## BEFORE HURRICANE SEASON\n\n### Know Your Risk\n• Determine if you live in hurricane-prone area\n• Learn your home's vulnerability\n• Know evacuation zone and routes\n• Identify nearby shelters\n\n### Prepare Your Home\n• Install storm shutters\n• Clear loose outdoor items\n• Trim trees and shrubs\n• Reinforce garage doors\n• Check roof straps\n• Clean gutters\n\n### Emergency Supplies - 7 Days\n□ Water (1 gallon/person/day for 7+ days)\n□ Non-perishable food\n□ Battery/hand-crank radio + NOAA Weather Radio\n□ Flashlights + extra batteries\n□ First aid kit\n□ Medications (7-day supply)\n□ Important documents\n□ Cash and credit cards\n□ Cell phone with chargers\n□ Whistle\n□ Tools\n□ Personal hygiene items\n\n## WHEN HURRICANE WATCH ISSUED\n(36-48 hours before impact)\n\n• Listen to local radio/TV\n• Review evacuation plan\n• Bring outdoor furniture inside\n• Cover windows\n• Turn refrigerator to coldest\n• Fill bathtub with water\n• Charge devices\n• Withdraw cash\n• Fill vehicle with gas\n\n## WHEN HURRICANE WARNING\n(Within 36 hours)\n\n⚠️ Last chance to take action!\n\n**If Ordered to Evacuate:**\n1. Leave IMMEDIATELY\n2. Follow evacuation routes\n3. Take emergency kit\n4. Turn off utilities\n5. Lock doors\n\n**If Sheltering in Place:**\n1. Stay inside away from windows\n2. Go to interior room\n3. Close interior doors\n4. Monitor weather radio\n\n## DURING THE HURRICANE\n\n• Stay in interior room\n• Keep curtains closed\n• Listen to weather radio\n\n### The Eye of the Storm\n⚠️ Storm is NOT over\n• Do NOT go outside\n• Winds will resume from opposite direction\n• Stay sheltered until all-clear\n\n## AFTER THE HURRICANE\n\n• Wait for official all-clear\n• Watch for downed power lines\n• Avoid flooded roads\n• Check for structural damage\n• Document damage for insurance\n• Don't use electricity until checked\n• Throw out contaminated food\n• Don't drink tap water until cleared`
            },
            {
                guide_id: 'fire-001', guide_title: 'Fire Safety & Evacuation', category: 'Fire', read_time: 7, icon: 'local-fire-department',
                preview: 'Critical information for fire prevention and emergency evacuation',
                guide_content: `# Fire Safety & Evacuation Guide\n\n## BEFORE A FIRE - PREVENTION\n\n### Install Safety Devices\n✓ Smoke alarms on every level\n✓ Alarms inside/outside sleeping areas\n✓ Carbon monoxide detectors\n✓ Fire extinguishers\n✓ Test alarms monthly\n✓ Replace batteries twice yearly\n\n### Create Escape Plan\n1. Draw floor plan with all doors/windows\n2. Mark two escape routes from each room\n3. Designate outside meeting place\n4. Ensure windows/doors open easily\n5. Practice escape plan twice yearly\n6. Include nighttime practice\n\n### Fire Extinguisher - PASS\n**P** - Pull the pin\n**A** - Aim at base of fire\n**S** - Squeeze the handle\n**S** - Sweep side to side\n\n### Home Fire Prevention\n**Kitchen:**\n• Never leave cooking unattended\n• Keep flammable items away from stove\n• Keep pot handles turned inward\n• Have fire extinguisher nearby\n\n**Electrical:**\n• Don't overload outlets\n• Replace damaged cords\n• Use surge protectors\n\n**Heating:**\n• Keep space heaters 3 feet from flammables\n• Never leave heaters on when sleeping\n• Clean chimney annually\n\n## DURING A FIRE\n\n### IF SMOKE ALARM SOUNDS:\n\n**ACT IMMEDIATELY**\n\n### Step 1: GET OUT FAST\n• Don't grab belongings\n• Follow escape plan\n• Use nearest exit\n• Crawl low under smoke\n• Feel doors before opening\n\n### Step 2: CRAWL LOW\n• Smoke and toxic gases rise\n• Breathable air near floor\n• Cover nose and mouth\n\n### Step 3: CLOSE DOORS\n• Slows fire spread\n\n### Step 4: GET OUT & STAY OUT\n• Go to meeting place\n• Never go back inside\n• Call 911 from outside\n\n### IF TRAPPED INSIDE:\n1. Close door\n2. Put towels under door\n3. Call 911\n4. Signal for help\n5. Stay low\n\n⚠️ NEVER HIDE FROM FIRE\n\n### IF CLOTHES CATCH FIRE:\n**STOP, DROP, and ROLL**\n1. STOP - Don't run\n2. DROP - Drop to ground\n3. ROLL - Roll over to smother flames\n\n## AFTER A FIRE\n\n• Account for all family members\n• Call 911 if not called\n• Do NOT re-enter building\n• Contact insurance company\n• Find safe place to stay\n• Don't enter until cleared\n• Photograph all damage\n\n### FIRE FACTS:\n🔥 You have less than 3 minutes to escape\n🔥 Smoke is more dangerous than flames\n🔥 Modern fires burn 8x faster\n🔥 Most deaths occur at night\n🔥 Closed doors save lives`
            },
            {
                guide_id: 'firstaid-001', guide_title: 'Emergency First Aid Basics', category: 'FirstAid', read_time: 15, icon: 'medical-services',
                preview: 'Essential first aid procedures everyone should know for emergencies',
                guide_content: `# Emergency First Aid Basics\n\n⚠️ This guide provides basic information. Always call 911 for serious injuries.\n\n## SCENE SAFETY\n\n1. Ensure scene is safe\n2. Use personal protective equipment\n3. Call 911 or have someone call\n4. Don't move injured person unless in danger\n\n## CPR\n\n### When to Perform\n• Person unresponsive and not breathing\n• No pulse detected\n\n### Adult CPR Steps:\n\n1. CHECK RESPONSIVENESS\n2. POSITION person flat on back\n3. HAND PLACEMENT - center of chest\n4. COMPRESSIONS (30)\n   • Push hard and fast\n   • Compress at least 2 inches\n   • Rate: 100-120/minute\n5. RESCUE BREATHS (2)\n   • Tilt head back, lift chin\n   • Pinch nose\n   • Make seal over mouth\n   • Give 1 breath lasting 1 second\n6. CONTINUE CYCLE\n   • 30 compressions : 2 breaths\n\n### Using an AED\n1. Turn on AED\n2. Remove clothing from chest\n3. Attach pads as shown\n4. Clear area\n5. Press "Analyze"\n6. If shock advised, press "Shock"\n7. Resume CPR immediately\n\n## CHOKING - Heimlich Maneuver\n\n### Signs:\n• Can't speak or cry\n• Difficulty breathing\n• Weak cough\n• Clutching throat\n\n### For Adults/Children Over 1:\n\n1. ASK: "Are you choking?"\n2. ABDOMINAL THRUSTS:\n   • Stand behind person\n   • Wrap arms around waist\n   • Make fist above navel\n   • Give quick upward thrusts\n   • Repeat until object expelled\n\n3. IF UNCONSCIOUS:\n   • Lower to ground\n   • Call 911\n   • Begin CPR\n\n### For Infants:\n1. BACK BLOWS (5)\n2. CHEST THRUSTS (5)\n3. REPEAT until object comes out\n\n## SEVERE BLEEDING\n\n1. PROTECT YOURSELF - wear gloves\n2. APPLY DIRECT PRESSURE\n   • Place clean cloth over wound\n   • Press firmly for 10+ minutes\n3. ELEVATE injured area above heart\n4. ADD MORE CLOTH if blood soaks through\n5. BANDAGE firmly once bleeding slows\n\n## BURNS\n\n### First Degree (Red, no blisters)\n• Cool under running water 10-20 min\n• Apply aloe vera\n• Cover with gauze\n\n### Second Degree (Blisters)\n• Cool with water 10-20 min\n• DON'T break blisters\n• Cover with sterile bandage\n• See doctor if larger than 3 inches\n\n### Third Degree (White/charred)\n⚠️ CALL 911 IMMEDIATELY\n• DON'T remove burned clothing\n• DON'T immerse in water\n• Cover with moist sterile bandage\n\n❌ Don't use ice\n❌ Don't apply butter/oil\n❌ Don't break blisters\n\n## SHOCK\n\n### Signs:\n• Pale, cold, clammy skin\n• Rapid weak pulse\n• Rapid breathing\n• Confusion\n\n### Treatment:\n1. Call 911\n2. Lay person down\n3. Elevate legs 12 inches\n4. Keep warm\n5. Don't give food/drink\n\n## FRACTURES\n\n### Signs:\n• Severe pain\n• Swelling, bruising\n• Deformity\n• Can't move or bear weight\n\n### Treatment:\n1. Call 911 for severe fractures\n2. Don't move injured area\n3. Immobilize with splint\n4. Apply ice pack\n5. Don't realign bone\n\n## WHEN TO CALL 911:\n\n• Difficulty breathing\n• Chest pain\n• Uncontrolled bleeding\n• Severe burns\n• Head/neck/back injury\n• Loss of consciousness\n• Severe allergic reaction\n• Poisoning\n• Seizures\n• Broken bones\n\n**When in doubt, call 911.**`
            }
        ];

        for (const guide of guides) {
            await db.runAsync(
                `INSERT INTO offline_guides_table (guide_id, guide_title, guide_content, category, read_time, icon, preview, is_bookmarked, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 0, datetime('now'))`,
                [guide.guide_id, guide.guide_title, guide.guide_content, guide.category, guide.read_time, guide.icon, guide.preview]
            );
        }

        console.log('[GuidesHelpers] ✅ Seeded', guides.length, 'guides');
    } catch (error) {
        console.error('[GuidesHelpers] Error seeding:', error);
        throw error;
    }
};



