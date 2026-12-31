export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  example: string;
  warningSigns: string[];
  prevention: string[];
  quiz: LessonQuiz[];
}

export const LESSONS: Lesson[] = [
  {
    id: "upi-fraud",
    title: "UPI fraud awareness",
    category: "Payments",
    readTime: "4 min",
    summary:
      "UPI is fast and convenient, but scammers exploit urgency, fake collect requests, and social engineering to trick people into authorizing payments.",
    example:
      "A caller claims a package delivery failed and sends a 'collect request' asking you to approve ₹1 to reschedule. Approving a collect request can debit money. Another common trick: someone claims to send you money and asks you to enter your UPI PIN to 'receive' it — entering a PIN authorizes a debit, not a credit.",
    warningSigns: [
      "Someone asks you to approve a collect request from an unknown contact.",
      "A caller says you must enter your UPI PIN to receive money or get a refund.",
      "Pressure to pay a small 'verification' or 'processing' amount first.",
      "Requests to scan a QR code sent by an unverified person to 'get money'.",
    ],
    prevention: [
      "Never enter your UPI PIN to receive money — receiving money requires no PIN.",
      "Do not approve collect requests from people you don't know and expect.",
      "Verify payment requests through the official app or by independently calling the organization.",
      "Use UPI app limits and review transaction details before authorizing.",
    ],
    quiz: [
      {
        question: "Someone says they are sending you a refund and asks you to enter your UPI PIN to receive it. What should you do?",
        options: ["Enter the PIN quickly", "Decline — receiving money never needs a UPI PIN", "Share your PIN with them", "Scan their QR code"],
        correctIndex: 1,
        explanation: "A UPI PIN authorizes outgoing payments. You never need it to receive money.",
      },
      {
        question: "An unknown number sends a ₹1 collect request labeled 'delivery verification'. What is the safest action?",
        options: ["Approve it", "Ignore and verify through the delivery company's official channel", "Call back the number and ask", "Approve and then block"],
        correctIndex: 1,
        explanation: "Approving a collect request can debit your account. Verify independently.",
      },
    ],
  },
  {
    id: "fake-jobs",
    title: "Fake job and internship offers",
    category: "Employment",
    readTime: "4 min",
    summary:
      "Fraudulent recruiters promise easy remote work or guaranteed internships, then demand upfront fees or personal documents.",
    example:
      "You receive an unsolicited message offering a remote data-entry job paying ₹40,000 per week with no experience required. After a short 'interview' on a chat app, they ask for a registration fee and your bank account details for 'salary setup'.",
    warningSigns: [
      "Unsolicited offer with unusually high pay for minimal work.",
      "No formal interview, or interview conducted only through chat messages.",
      "Upfront registration, training, or background-check fees.",
      "Generic email domains (like @gmail.com) claiming to represent a company.",
      "Requests for OTPs, banking credentials, or gift-card purchases.",
    ],
    prevention: [
      "Verify the role on the company's official careers page.",
      "Never pay to get a job or internship.",
      "Do not share OTPs, bank passwords, or document originals with unverified recruiters.",
      "Research the recruiter and company independently.",
    ],
    quiz: [
      {
        question: "A 'recruiter' asks for a ₹2,000 registration fee before onboarding. What should you do?",
        options: ["Pay to secure the role", "Refuse — legitimate employers don't charge upfront fees", "Ask for a discount", "Share bank details instead"],
        correctIndex: 1,
        explanation: "Upfront job fees are one of the strongest indicators of an employment scam.",
      },
    ],
  },
  {
    id: "scholarship-scams",
    title: "Scholarship scams",
    category: "Education",
    readTime: "3 min",
    summary:
      "Scammers target students and families with fake scholarship approvals, demanding processing fees and bank details.",
    example:
      "A message says your scholarship application has been selected and asks you to pay a small processing fee within 2 hours to release the funds, along with your Aadhaar/PAN and bank credentials.",
    warningSigns: [
      "Claims you won a scholarship you don't remember applying for.",
      "Short deadlines to create panic.",
      "Processing, release, or verification fees.",
      "Requests for OTPs, card numbers, or account passwords.",
    ],
    prevention: [
      "Check status only on the official scholarship portal or with your institution.",
      "Legitimate scholarships do not ask for OTPs or passwords.",
      "Never pay a fee to receive a scholarship award.",
    ],
    quiz: [
      {
        question: "A message says your scholarship is approved but you must pay a processing fee today. Best response?",
        options: ["Pay immediately", "Verify on the official portal and ignore the message", "Share your OTP", "Forward to friends"],
        correctIndex: 1,
        explanation: "Always verify through official portals; never pay to receive an award.",
      },
    ],
  },
  {
    id: "phishing",
    title: "Phishing",
    category: "Links & accounts",
    readTime: "5 min",
    summary:
      "Phishing messages impersonate trusted brands to steal logins, OTPs, or payment information through fake websites.",
    example:
      "An email claims your account will be suspended unless you 'verify' within 24 hours. The button points to a lookalike domain using extra words or misspellings, e.g. login-secure-example.com instead of example.com.",
    warningSigns: [
      "Link destination differs from the displayed text or expected brand domain.",
      "Misspelled domains, odd TLDs, or extra words before the real domain name.",
      "Urgent threats of suspension or account closure.",
      "Generic greetings and poor grammar.",
      "Requests for passwords, OTPs, or card details.",
    ],
    prevention: [
      "Hover on links (desktop) or long-press (mobile) to inspect the domain before tapping.",
      "Open the official app or type the known website address yourself.",
      "Enable multi-factor authentication where available.",
      "Use a password manager — it won't autofill on lookalike domains.",
    ],
    quiz: [
      {
        question: "A 'bank' email asks you to sign in via a link. What's the safest way to check your account?",
        options: ["Click the email link", "Open the official bank app or type the official URL yourself", "Reply with your password", "Call the number inside the email"],
        correctIndex: 1,
        explanation: "Using official channels avoids lookalike sites and fake support numbers.",
      },
    ],
  },
  {
    id: "fake-support",
    title: "Fake customer support",
    category: "Impersonation",
    readTime: "4 min",
    summary:
      "Scammers pose as support agents on phone calls, social media, or search ads to gain remote access or extract OTPs.",
    example:
      "You search for a company's helpline and call a number from a fake ad. The 'agent' claims your account is compromised and asks you to install a remote-access app or share a verification code to 'fix' it.",
    warningSigns: [
      "Unsolicited calls or messages claiming to be support.",
      "Requests to install screen-sharing or remote-access apps.",
      "Asking for OTPs, passwords, or UPI PINs.",
      "Support numbers found in random ads or message links rather than official sites.",
    ],
    prevention: [
      "Find support contacts only on the official website or inside the official app.",
      "Never install remote-access apps for unsolicited 'support'.",
      "End the call and call back via the official channel.",
    ],
    quiz: [
      {
        question: "A 'support agent' asks you to share a one-time code to verify your identity. What should you do?",
        options: ["Share it quickly", "Hang up — no legitimate support needs your OTP", "Read it out loud", "Install their app"],
        correctIndex: 1,
        explanation: "OTPs are for you alone. Sharing one can give an attacker account or payment access.",
      },
    ],
  },
  {
    id: "otp-credentials",
    title: "OTP and credential theft",
    category: "Account security",
    readTime: "4 min",
    summary:
      "One-time passwords and passwords are the keys to your accounts. Scammers manufacture reasons to make you hand them over.",
    example:
      "A message says 'Your OTP is 482910. Do not share it with anyone.' Minutes later, a caller claiming to be from your bank asks you to read out the code to 'cancel a fraudulent transaction'.",
    warningSigns: [
      "Anyone asking for an OTP, PIN, password, or verification code.",
      "A caller creating urgency around a transaction or 'suspicious login'.",
      "Requests to forward OTP SMS messages or screenshots.",
      "Login links sent via SMS/WhatsApp asking you to enter credentials.",
    ],
    prevention: [
      "Treat OTPs like cash — never share them with anyone.",
      "Ignore unsolicited calls about OTPs; contact your bank independently.",
      "Use unique passwords and a password manager.",
      "Turn on app-based two-factor authentication where supported.",
    ],
    quiz: [
      {
        question: "Who should ever receive your OTP?",
        options: ["Bank support over phone", "A friend in urgent need", "No one — only you enter it on the official site/app", "Delivery agent"],
        correctIndex: 2,
        explanation: "No legitimate party needs your OTP. Only you should enter it on a service you initiated.",
      },
    ],
  },
  {
    id: "investment-scams",
    title: "Investment scams",
    category: "Money",
    readTime: "5 min",
    summary:
      "Fraudulent 'guaranteed return' schemes lure people with fake dashboards, small initial payouts, and pressure to invest more.",
    example:
      "A social media ad promises 300% returns in a week through a 'private trading group'. After a small 'profit' is shown, you're urged to invest a much larger amount, then told you must pay a release fee to withdraw.",
    warningSigns: [
      "Guaranteed or impossibly high returns with 'zero risk'.",
      "Pressure to act today or join an exclusive group.",
      "Unregulated apps or websites with anonymous operators.",
      "Withdrawal requires an extra 'tax' or 'unlock fee'.",
    ],
    prevention: [
      "Check registration with the relevant financial regulator before investing.",
      "Be skeptical of guaranteed returns — all investments carry risk.",
      "Never invest money you cannot afford to lose based on a social media tip.",
      "Discuss significant decisions with a trusted, independent person.",
    ],
    quiz: [
      {
        question: "A platform promises guaranteed 30% weekly returns. What is the safest interpretation?",
        options: ["A great opportunity", "A major red flag", "Normal market behavior", "Safe if friends joined"],
        correctIndex: 1,
        explanation: "Guaranteed high short-term returns are a classic investment fraud indicator.",
      },
    ],
  },
  {
    id: "social-impersonation",
    title: "Social media impersonation",
    category: "Identity",
    readTime: "4 min",
    summary:
      "Attackers clone profiles of friends, colleagues, or public figures to ask for money, favors, or credentials.",
    example:
      "A duplicate account using a friend's photos messages you: 'I'm in an emergency, please send ₹5,000 to this UPI ID, I'll return it tomorrow.' The profile was created yesterday and has very few posts.",
    warningSigns: [
      "A known person contacts you from a new account or number.",
      "Urgent money requests with excuses for why they can't call.",
      "Minor spelling differences in a handle or display name.",
      "Requests to move to a new chat platform quickly.",
    ],
    prevention: [
      "Call the person on their known phone number before sending money.",
      "Check account creation date, handle, and mutual connections.",
      "Confirm via a second independent channel (e.g., in person or a trusted group).",
      "Report impersonation accounts on the platform.",
    ],
    quiz: [
      {
        question: "A 'friend' messages from a new account asking for urgent money. What should you do first?",
        options: ["Send immediately", "Call them on their known number to verify", "Ask for their OTP", "Share your bank details"],
        correctIndex: 1,
        explanation: "Always verify through a known, independent channel before acting.",
      },
    ],
  },
];
