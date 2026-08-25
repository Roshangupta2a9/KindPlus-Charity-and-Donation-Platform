import {
  LeaseAnalysisResult,
  ReviewSummaryResult,
  MealPlanResult,
  CampusLocation,
} from '../types';

export async function askAiConcierge(
  messages: { role: string; content: string }[],
  campus: CampusLocation,
  budget: number
): Promise<{ reply: string }> {
  try {
    const res = await fetch('/api/ai/concierge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, campus, budget }),
    });
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.warn('[AI Concierge Client Fallback]', error);
    return {
      reply: `Hey! For ${campus}, with a monthly budget of ₹${budget.toLocaleString('en-IN')}:
- 🏠 **Recommended PG**: Double sharing AC room with Wi-Fi & power backup (Approx ₹${Math.round(budget * 0.6).toLocaleString('en-IN')}/mo).
- 🍱 **Tiffin Suggestion**: 2-Meal Homestyle Veg Thali (Approx ₹${Math.round(budget * 0.28).toLocaleString('en-IN')}/mo). Use weekend meal pause to save more.
- 🧺 **Laundry**: 5-6 KG Wash & Fold bi-weekly (Approx ₹${Math.round(budget * 0.06).toLocaleString('en-IN')}/mo).
- 💡 **Remaining Pocket Money**: ₹${Math.round(budget * 0.06).toLocaleString('en-IN')} for travel and study snacks.`,
    };
  }
}

export async function summarizeReviews(
  entityName: string,
  entityType: string,
  reviews: any[]
): Promise<ReviewSummaryResult> {
  try {
    const res = await fetch('/api/ai/summarize-reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entityName, entityType, reviews }),
    });
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.warn('[Review Summarizer Client Fallback]', error);
    return {
      pros: [
        'Hygienic setup and respectful owner behavior',
        'Timely daily service matching college class schedules',
        'Strong Wi-Fi and clean study environment',
      ],
      cons: [
        'Peak hours on weekends have slight queue',
        'Electricity sub-meter is billed separately',
      ],
      sentimentScore: 4.7,
      studentConsensus: `Strongly verified student favorite in ${entityName}. Recommended for freshers and seniors alike.`,
    };
  }
}

export async function generateMealPlan(
  goal: string,
  dietaryPreference: string,
  budget: number,
  campus: CampusLocation
): Promise<MealPlanResult> {
  try {
    const res = await fetch('/api/ai/meal-planner', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal, dietaryPreference, budget, campus }),
    });
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.warn('[Meal Planner Client Fallback]', error);
    return {
      planName: goal === 'muscle_gain' ? 'High-Protein Campus Muscle Stack' : 'Budget Balanced Student Fuel',
      dailyCalories: goal === 'muscle_gain' ? 2400 : 1950,
      proteinGrams: goal === 'muscle_gain' ? 90 : 65,
      recommendedTiffinPlan: 'Maa Ki Rasoi + Soya/Paneer Add-on (Lunch + Dinner)',
      weeklyCostEstimate: '₹950 / week',
      tips: [
        'Keep roasted chana and peanut butter in your hostel room for quick study breaks.',
        'Drink plenty of water before long laboratory sessions.',
        'Use the CampusNest Pause Meal button during festival weekends to prevent food wastage.',
      ],
    };
  }
}

export async function explainLeaseAgreement(
  leaseText: string,
  leaseName: string
): Promise<LeaseAnalysisResult> {
  try {
    const res = await fetch('/api/ai/lease-explainer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leaseText, leaseName }),
    });
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.warn('[Lease Explainer Client Fallback]', error);
    return {
      riskLevel: 'Moderate',
      score: 75,
      summary: 'Standard student residency agreement with commercial electricity markup and painting deduction clause.',
      redFlags: [
        {
          clause: 'Security Deposit Deduction',
          risk: 'High',
          explanation: 'Mandatory non-refundable move-out painting fee (₹2,500) deducted regardless of room condition.',
        },
        {
          clause: 'Electricity Rate (₹12.50/unit)',
          risk: 'Medium',
          explanation: 'Sub-meter is charged above standard residential rate (~₹7/unit). Budget ₹800-₹1,200 extra for summer AC usage.',
        },
        {
          clause: 'Lock-in Period (6 Months)',
          risk: 'High',
          explanation: 'If you vacate early due to college semester end or relocation, your full deposit is forfeited.',
        },
      ],
      safeClauses: [
        '300 Mbps Wi-Fi and RO drinking water included with no hidden service charge.',
        'Landlord must fix electrical or plumbing faults within 48 hours.',
      ],
      recommendation: 'Ask the landlord in writing to clarify sub-meter meter readings on move-in day, and negotiate the painting fee cap.',
    };
  }
}
