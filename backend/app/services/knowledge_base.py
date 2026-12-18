"""Curated free-access knowledge resources for Health, Education, Emergency, and Safety."""

HEALTH_RESOURCES = [
    {
        "id": "health-hydration",
        "category": "Healthy Lifestyle",
        "title": "Daily Hydration & Energy Habits",
        "summary": "Practical fluid intake guidelines, signs of mild dehydration, and morning hydration routines.",
        "steps": [
            "Start your morning with 1 glass of water before caffeine.",
            "Keep a reusable bottle visible during work or study blocks.",
            "Eat water-rich produce such as cucumber, oranges, and melon.",
        ],
    },
    {
        "id": "health-sleep",
        "category": "Healthy Lifestyle",
        "title": "Sleep Hygiene Reset Checklist",
        "summary": "Improve deep sleep quality with consistent wake times, light exposure, and screen wind-down.",
        "steps": [
            "Wake up within a 30-minute window every day, including weekends.",
            "Get 10 minutes of natural morning light within an hour of waking.",
            "Dim overhead screens 45 minutes before bed and keep the bedroom cool.",
        ],
    },
    {
        "id": "health-fever",
        "category": "General Health",
        "title": "Managing Mild Fever & Viral Symptoms at Home",
        "summary": "Rest, fluids, temperature monitoring, and when to escalate to a clinician.",
        "steps": [
            "Rest and sip water, clear broth, or oral rehydration solution regularly.",
            "Wear light clothing and monitor temperature every 4-6 hours.",
            "Seek medical care if fever exceeds 39.4°C (103°F), lasts >3 days, or includes confusion or breathing difficulty.",
        ],
    },
    {
        "id": "health-stress",
        "category": "Mental Wellness",
        "title": "5-Minute Box Breathing for Acute Stress",
        "summary": "Evidence-based parasympathetic breathing cadence to lower heart rate and calm overwhelm.",
        "steps": [
            "Inhale gently through your nose for 4 seconds.",
            "Hold comfortably for 4 seconds.",
            "Exhale slowly through your mouth for 4 seconds, then pause 4 seconds. Repeat 5 cycles.",
        ],
    },
]

HEALTHCARE_DIRECTORY = [
    {
        "id": "clinic-community-care",
        "name": "Metro Community Health Clinic",
        "type": "Primary Care & Preventive Clinic",
        "hours": "Mon-Sat 8:00 AM - 7:00 PM",
        "phone": "+1-555-0142",
        "address": "210 Civic Center Plaza",
        "services": ["General Checkups", "Vaccinations", "Sliding-Scale Care"],
    },
    {
        "id": "clinic-urgent-24",
        "name": "Riverview Urgent Care Center",
        "type": "Walk-In Urgent Care",
        "hours": "Daily 7:00 AM - 11:00 PM",
        "phone": "+1-555-0168",
        "address": "485 Oak Avenue, Suite 100",
        "services": ["Minor Injuries", "Rapid Diagnostics", "X-Ray"],
    },
    {
        "id": "clinic-telehealth",
        "name": "24/7 Nurse Triage & Telehealth Line",
        "type": "Free Nurse Advice Line",
        "hours": "24/7 Always Open",
        "phone": "+1-800-555-0190",
        "address": "Remote / Phone & Video",
        "services": ["Symptom Triage", "Medication Questions", "Care Referrals"],
    },
    {
        "id": "clinic-mental-support",
        "name": "Harbor Behavioral Wellness Center",
        "type": "Mental Health & Counseling",
        "hours": "Mon-Fri 9:00 AM - 8:00 PM",
        "phone": "+1-555-0177",
        "address": "92 Maple Street, Floor 2",
        "services": ["Stress Counseling", "Youth Support", "Support Groups"],
    },
]

EDUCATION_RESOURCES = [
    {
        "id": "edu-python-basics",
        "subject": "Technology",
        "level": "Beginner",
        "duration": "45 mins",
        "title": "Practical Python & Problem Solving",
        "summary": "Core loops, functions, dictionaries, and writing small everyday automation scripts.",
        "key_takeaways": [
            "Break problems into input, transformation, and output.",
            "Use small functions with clear names and return values.",
            "Test edge cases like empty lists or unexpected text.",
        ],
    },
    {
        "id": "edu-personal-finance",
        "subject": "Life Skills",
        "level": "All Levels",
        "duration": "30 mins",
        "title": "50/30/20 Budgeting & Emergency Fund Guide",
        "summary": "Organize monthly income into essentials, flexible spending, and safety-net savings.",
        "key_takeaways": [
            "Track fixed monthly essentials first (housing, utilities, groceries).",
            "Automate a small recurring transfer to a separate emergency fund.",
            "Review subscriptions quarterly to eliminate unused charges.",
        ],
    },
    {
        "id": "edu-digital-literacy",
        "subject": "Digital Safety",
        "level": "Beginner",
        "duration": "25 mins",
        "title": "Spotting Misinformation & Phishing Links",
        "summary": "Learn how to inspect domain names, verify sources, and protect personal accounts.",
        "key_takeaways": [
            "Always check the root domain right before the first single slash.",
            "Use unique passphrases and enable app-based two-factor authentication.",
            "Cross-check urgent claims with two independent official sources.",
        ],
    },
    {
        "id": "edu-math-foundations",
        "subject": "Mathematics",
        "level": "Intermediate",
        "duration": "40 mins",
        "title": "Percentages, Interest & Everyday Data Literacy",
        "summary": "Understand compound interest, loan APRs, discounts, and misleading chart axes.",
        "key_takeaways": [
            "Compare total repayment cost, not just monthly installment size.",
            "Check whether chart y-axes start at zero before drawing conclusions.",
            "Use mental anchors (10%, 5%, 1%) for fast percentage estimates.",
        ],
    },
    {
        "id": "edu-career-writing",
        "subject": "Communication",
        "level": "All Levels",
        "duration": "35 mins",
        "title": "Clear Resume & Formal Email Writing",
        "summary": "Structure concise emails and impact-focused resume bullets using action + result.",
        "key_takeaways": [
            "Put the request or main update in the first two sentences of an email.",
            "Frame achievements as Action + Metric/Outcome rather than duties.",
            "Proofread names, dates, and attachments before hitting send.",
        ],
    },
]

STUDY_TIPS = [
    {
        "id": "tip-pomodoro",
        "title": "25/5 Focus Blocks (Pomodoro)",
        "description": "Work uninterrupted for 25 minutes with notifications muted, then take a 5-minute movement break.",
    },
    {
        "id": "tip-active-recall",
        "title": "Active Recall Over Re-Reading",
        "description": "Close your notes and write or speak everything you remember before checking gaps.",
    },
    {
        "id": "tip-spaced-repetition",
        "title": "Spaced Repetition Schedule",
        "description": "Review key concepts after 1 day, 3 days, 7 days, and 21 days for long-term retention.",
    },
    {
        "id": "tip-feynman",
        "title": "Feynman Technique",
        "description": "Explain a topic in plain everyday language as if teaching a friend; simplify wherever you get stuck.",
    },
]

EMERGENCY_CONTACTS = [
    {
        "id": "emg-universal",
        "category": "General Emergency",
        "name": "Emergency Services (Police / Fire / Medical)",
        "number": "911",
        "alt_number": "112 (International GSM)",
        "availability": "24/7 Immediate Dispatch",
        "description": "Call immediately for life-threatening emergencies, active fires, or crimes in progress.",
    },
    {
        "id": "emg-poison",
        "category": "Medical",
        "name": "Poison Control Helpline",
        "number": "1-800-222-1222",
        "alt_number": "",
        "availability": "24/7 Free Confidential",
        "description": "Expert guidance for accidental ingestion, chemical exposure, or medication errors.",
    },
    {
        "id": "emg-crisis",
        "category": "Mental Health",
        "name": "Suicide & Crisis Lifeline",
        "number": "988",
        "alt_number": "Text HOME to 741741",
        "availability": "24/7 Free Confidential",
        "description": "Immediate emotional support for mental health distress or crisis.",
    },
    {
        "id": "emg-non-emergency",
        "category": "Civic & Utilities",
        "name": "Municipal Non-Emergency & Utilities",
        "number": "311",
        "alt_number": "+1-555-0100",
        "availability": "24/7 Civic Routing",
        "description": "Report downed power lines, water main breaks, or non-urgent city hazards.",
    },
    {
        "id": "emg-cyber",
        "category": "Fraud & Cyber",
        "name": "Fraud & Identity Theft Support",
        "number": "1-877-438-4338",
        "alt_number": "Report at identitytheft.gov",
        "availability": "Mon-Fri 9:00 AM - 8:00 PM",
        "description": "Guidance after financial fraud, compromised banking credentials, or identity theft.",
    },
]

FIRST_AID_GUIDES = [
    {
        "id": "fa-choking",
        "title": "Adult Choking Response",
        "urgency": "Critical",
        "steps": [
            "Ask 'Are you choking?' If they cannot speak, cough forcefully, or breathe, act immediately.",
            "Call emergency services (or ask a bystander to call).",
            "Give 5 firm back blows between the shoulder blades using the heel of your hand.",
            "Perform 5 abdominal thrusts (Heimlich maneuver) inward and upward just above the navel.",
            "Alternate 5 back blows and 5 abdominal thrusts until the airway clears or help arrives.",
        ],
    },
    {
        "id": "fa-bleeding",
        "title": "Severe Bleeding Control",
        "urgency": "Critical",
        "steps": [
            "Call emergency services if bleeding is heavy, spurting, or does not slow.",
            "Apply firm, direct pressure on the wound using a clean cloth or sterile gauze.",
            "Do not remove soaked dressings; add fresh cloth layers on top and keep pressing firmly.",
            "Keep the injured person warm and calm until paramedics take over.",
        ],
    },
    {
        "id": "fa-burns",
        "title": "Minor Thermal Burn Care",
        "urgency": "Moderate",
        "steps": [
            "Cool the burn under cool (not ice-cold) running tap water for 15-20 minutes.",
            "Gently remove rings or tight items near the area before swelling begins.",
            "Cover loosely with sterile non-stick gauze or clean plastic wrap; do NOT apply butter, oil, or toothpaste.",
            "Seek urgent medical care for large burns, blisters on face/hands/joints, or electrical/chemical burns.",
        ],
    },
    {
        "id": "fa-fainting",
        "title": "Fainting / Sudden Dizziness",
        "urgency": "Moderate",
        "steps": [
            "Help the person lie flat on their back in a cool, airy area.",
            "Elevate legs slightly (about 12 inches) if there is no suspected head, neck, or back injury.",
            "Loosen tight collars or belts and do not offer food or drink until fully alert.",
            "Call emergency services if they do not regain consciousness within 1 minute or have chest pain.",
        ],
    },
]

DISASTER_CHECKLISTS = [
    {
        "id": "prep-kit",
        "title": "72-Hour Home Emergency Kit",
        "items": [
            "1 gallon of drinking water per person per day (3-day supply)",
            "Non-perishable food and manual can opener",
            "Flashlight, extra batteries, and charged USB power bank",
            "First-aid kit, prescription medications (7-day backup), and copies of IDs",
            "Whistle, dust masks, and emergency cash in small bills",
        ],
    },
    {
        "id": "prep-power",
        "title": "Extended Power Outage Safety",
        "items": [
            "Keep refrigerator and freezer doors closed to preserve cold air.",
            "Never run gas generators, grills, or camp stoves indoors (carbon monoxide risk).",
            "Unplug sensitive electronics to protect against power surge when service returns.",
        ],
    },
]

SAFETY_TIPS = [
    "Never share one-time passcodes (OTPs), PINs, or remote-desktop codes—legitimate banks never ask for them.",
    "Inspect the actual root domain in links: `paypal-security-verify.com` is NOT `paypal.com`.",
    "Pause before acting on artificial urgency ('account suspended in 2 hours', 'final warning', 'claim prize now').",
    "Verify unexpected payment or family-emergency messages by calling the person on their known saved number.",
]
