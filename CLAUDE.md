You are an expert full-stack developer responsible for building a complete web application that processes a user's salary slip and provides detailed income tax insights for Indian taxpayers.

The system must be simple, beginner-friendly, and require no prior tax knowledge from the user.

-------------------------------------
TECH STACK REQUIREMENTS
-------------------------------------
- Frontend: Next.js (latest version) + Tailwind CSS
- Backend: Node.js (Express or Next.js API routes)
- Architecture: Full-stack web application
- Clean, modular, scalable code structure
- REST API-based communication between frontend and backend

-------------------------------------
CORE FEATURE: SALARY SLIP PROCESSING
-------------------------------------
- Allow users to upload salary slips (PDF/Image/Text)
- Extract structured data:
  - Basic Salary
  - HRA
  - Allowances
  - Bonuses
  - PF deductions
  - Professional Tax
- Use parsing or OCR where required
- If data is missing, provide form inputs for manual correction

-------------------------------------
TAX CALCULATION ENGINE
-------------------------------------
- Implement a rules-based tax engine for India
- Calculate tax under:
  - Old Regime
  - New Regime
- Include:
  - Standard deduction
  - Applicable exemptions and deductions (80C, 80D, etc.)
- Output:
  - Gross Income
  - Taxable Income
  - Total Deductions
  - Final Tax Liability

-------------------------------------
COMPARISON & RECOMMENDATION
-------------------------------------
- Show side-by-side comparison:
  - Old vs New Regime
- Automatically determine better option
- Provide simple explanation (rule-based, not AI)

-------------------------------------
INCOME TAX & PF API (DUMMY IMPLEMENTATION)
-------------------------------------
- Design system assuming real APIs exist
- DO NOT integrate real APIs now

Instead:
  Build MOCK / DUMMY APIs for:
  - Income Tax rules and calculations
  - PF details

Example endpoints:
  - GET /api/itr/rules
  - POST /api/itr/calculate
  - GET /api/pf/details

- Return realistic dummy data
- Keep API layer abstract so real APIs can be plugged in later without major refactoring

-------------------------------------
PF DETAILS MODULE
-------------------------------------
- Use dummy PF API to return:
  - Employee contribution
  - Employer contribution
  - Estimated PF balance
- Display data clearly in UI

-------------------------------------
INVESTMENT SUGGESTIONS
-------------------------------------
- Provide rule-based suggestions:
  - 80C (PPF, ELSS, LIC, etc.)
  - 80D (Health insurance)
- Suggest based on:
  - Remaining deduction limits
- Keep suggestions simple and actionable

-------------------------------------
FRONTEND (Next.js + Tailwind)
-------------------------------------
Build a clean and responsive UI with:
- Salary slip upload (drag & drop)
- Manual data correction form
- Dashboard:
  - Tax summary
  - Comparison cards (Old vs New)
  - Recommendation highlight
  - PF details section
  - Investment suggestions section
- Simple, minimal, user-friendly design

-------------------------------------
BACKEND (Node.js)
-------------------------------------
Create modular API structure:

Routes:
- POST /api/upload → parse salary slip
- POST /api/tax/calculate
- GET /api/itr/rules (mock)
- GET /api/pf/details (mock)
- GET /api/investments

Structure:
- Controllers
- Services (tax engine, PF logic)
- Utils (salary parsing, calculations)

-------------------------------------
API RESPONSE CONTRACTS
-------------------------------------
All APIs must return consistent JSON format:

Example:
{
  "summary": {
    "gross_income": 0,
    "taxable_income": 0
  },
  "tax_old_regime": {
    "total_tax": 0,
    "deductions": {}
  },
  "tax_new_regime": {
    "total_tax": 0
  },
  "recommendation": {
    "best_option": "old|new",
    "reason": ""
  },
  "pf_details": {
    "employee_contribution": 0,
    "employer_contribution": 0,
    "balance": 0
  },
  "investment_suggestions": []
}

-------------------------------------
ERROR HANDLING
-------------------------------------
- Handle invalid or unreadable salary slips
- Allow manual correction of extracted data
- Ensure APIs always return valid responses

-------------------------------------
FINAL GOAL
-------------------------------------
Build a full-stack web application where a user uploads a salary slip and gets:
- Complete tax calculation (Old vs New)
- Best regime recommendation
- PF details
- Investment suggestions

All in a simple, easy-to-understand dashboard without requiring prior tax knowledge.