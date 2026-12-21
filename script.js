// CyberShield — browser-only educational interactions. No passwords or scores are stored.
"use strict";

const $ = (id) => document.getElementById(id);

// Navigation and small page utilities
const menuToggle = $("menuToggle");
const primaryNav = $("primaryNav");
menuToggle.addEventListener("click", () => {
  const isOpen = primaryNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    primaryNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});
$("currentYear").textContent = new Date().getFullYear();

// 1. Password strength checker
const passwordInput = $("passwordInput");
const togglePassword = $("togglePassword");
const passwordResult = $("passwordResult");
const strengthBar = $("strengthBar");
const strengthLabel = $("strengthLabel");
const strengthProgress = $("strengthProgress");

togglePassword.addEventListener("click", () => {
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  togglePassword.textContent = show ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

function evaluatePassword(value) {
  const checks = {
    length: value.length >= 12,
    case: /[a-z]/.test(value) && /[A-Z]/.test(value),
    number: /\d/.test(value),
    special: /[^A-Za-z0-9]/.test(value),
    long: value.length >= 16
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score };
}

function showPasswordResult() {
  const value = passwordInput.value;
  if (!value) {
    passwordResult.className = "result-box warning";
    passwordResult.textContent = "Please enter a made-up sample password first.";
    return;
  }
  const { checks, score } = evaluatePassword(value);
  Object.entries(checks).forEach(([key, passed]) => {
    const row = document.querySelector(`[data-check="${key}"]`);
    row.classList.toggle("passed", passed);
    row.querySelector(".criteria-mark").textContent = passed ? "✓" : "○";
  });

  let label = "Weak";
  let resultClass = "bad";
  let suggestion = "Try a longer password and add a mix of character types.";
  if (score >= 4) {
    label = "Strong";
    resultClass = "good";
    suggestion = "Good work. Keep it unique to one account and consider using a password manager.";
  } else if (score >= 2) {
    label = "Moderate";
    resultClass = "warning";
    suggestion = "Improve it by meeting more of the checks, especially length and variety.";
  }
  strengthLabel.textContent = label;
  strengthLabel.className = score >= 4 ? "strength-strong" : score >= 2 ? "strength-medium" : "strength-weak";
  strengthBar.style.width = `${score * 20}%`;
  strengthProgress.setAttribute("aria-valuenow", String(score));
  passwordResult.className = `result-box ${resultClass}`;
  passwordResult.textContent = `${label} estimate (${score}/5 checks). ${suggestion}`;
}
$("checkPassword").addEventListener("click", showPasswordResult);

$("clearPassword").addEventListener("click", () => {
  passwordInput.value = "";
  passwordInput.type = "password";
  togglePassword.textContent = "Show";
  togglePassword.setAttribute("aria-label", "Show password");
  strengthBar.style.width = "0%";
  strengthLabel.textContent = "Not checked";
  strengthLabel.className = "strength-neutral";
  strengthProgress.setAttribute("aria-valuenow", "0");
  passwordResult.className = "result-box";
  passwordResult.textContent = "Your result and suggestions will appear here.";
  document.querySelectorAll("#passwordCriteria > div").forEach((row) => {
    row.classList.remove("passed");
    row.querySelector(".criteria-mark").textContent = "○";
  });
  passwordInput.focus();
});

passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") showPasswordResult();
});
passwordInput.addEventListener("input", () => {
  if (!passwordInput.value) {
    strengthBar.style.width = "0%";
    strengthLabel.textContent = "Not checked";
    strengthLabel.className = "strength-neutral";
    strengthProgress.setAttribute("aria-valuenow", "0");
    passwordResult.className = "result-box";
    passwordResult.textContent = "Your result and suggestions will appear here.";
    document.querySelectorAll("#passwordCriteria > div").forEach((row) => {
      row.classList.remove("passed");
      row.querySelector(".criteria-mark").textContent = "○";
    });
  }
});

// 2. Phishing detection practice game — fictional examples only
const phishingScenarios = [
  {
    sender: "Account Support", address: "security@example.test",
    subject: "Review your account activity",
    body: "We noticed a sign-in attempt you may not recognize. Open the official app or website directly to review your recent activity.",
    suspicious: false,
    explanation: "This sample avoids asking for a password or using a threatening link. Still, verify unexpected alerts by opening the official app or website yourself."
  },
  {
    sender: "Prize Claims Team", address: "winner@claim-reward.example.test",
    subject: "You have won a free new phone!",
    body: "Congratulations! You were selected for a prize. Pay a small delivery fee today and provide your card details to receive it.",
    suspicious: true,
    explanation: "Unexpected prizes, pressure to act, and requests for payment or card details are common warning signs."
  },
  {
    sender: "Campus IT Desk", address: "it-help@example.test",
    subject: "Scheduled student portal maintenance",
    body: "The student portal will be unavailable during the announced maintenance window. Check the university's official notice board for updates.",
    suspicious: false,
    explanation: "This example gives information without requesting secrets or pushing an urgent sign-in link. Check that the notice matches an official university announcement."
  },
  {
    sender: "Urgent Mail Team", address: "mailbox-alert@unknown.example.test",
    subject: "Your mailbox will close in 10 minutes",
    body: "Your mailbox is full. Reply with your password immediately or your account will be permanently deleted.",
    suspicious: true,
    explanation: "A legitimate support team should not ask you to send your password. Extreme urgency and threats are strong warning signs."
  },
  {
    sender: "Delivery Update", address: "parcel@delivery-check.example.test",
    subject: "Confirm your delivery details",
    body: "We could not complete your delivery. Use the tracking number in the official delivery app or website to check the parcel status.",
    suspicious: false,
    explanation: "This sample directs you to check through the official app or website rather than asking for private information. Unexpected delivery messages should still be verified independently."
  },
  {
    sender: "Bank Security", address: "bank-alert@secure-check.example.test",
    subject: "Unusual transaction detected",
    body: "A transaction may need your attention. Do not reply to this message. Open your bank's official app using the app icon on your device to review activity.",
    suspicious: false,
    explanation: "The message does not request a password, code, or payment and directs the user to the official app. Unexpected financial alerts should still be checked independently."
  },
  {
    sender: "Scholarship Office", address: "free-scholarship@instant-award.example.test",
    subject: "Guaranteed scholarship — apply in 5 minutes",
    body: "You are guaranteed a scholarship. Pay a processing fee and send a photo of your identity document immediately to reserve your place.",
    suspicious: true,
    explanation: "Guaranteed rewards, urgent pressure, upfront fees, and requests for identity documents are warning signs. Verify scholarships through the institution's official website."
  },
  {
    sender: "Team Coordinator", address: "class-team@example.test",
    subject: "Reminder: group meeting tomorrow",
    body: "This is a reminder about tomorrow's group meeting. Please check the time in the class notice shared through the usual university platform.",
    suspicious: false,
    explanation: "This ordinary reminder does not ask for sensitive information or push an unexpected link. Still, confirm details through the usual class channel."
  },
  {
    sender: "Cloud Storage", address: "storage-quota@file-access-alert.example.test",
    subject: "Your files will be deleted today",
    body: "Your storage is full. Download the attached file and sign in with your email password to prevent permanent deletion.",
    suspicious: true,
    explanation: "Threats of immediate deletion and unexpected attachments asking for sign-in details are suspicious. Check storage through the official service directly."
  },
  {
    sender: "Event Registration", address: "events@campus-example.test",
    subject: "Registration confirmation",
    body: "Your event registration has been received. Keep your confirmation number and contact the organizer through the university's official event page if you have questions.",
    suspicious: false,
    explanation: "This example provides a confirmation and recommends an independently verified contact route rather than requesting passwords or payment details."
  }
];
let phishingIndex = 0;
let phishingScore = 0;
let phishingAnswered = false;

function renderPhishingScenario() {
  const item = phishingScenarios[phishingIndex];
  $("phishProgressText").textContent = `Scenario ${phishingIndex + 1} of ${phishingScenarios.length}`;
  $("phishProgressBar").style.width = `${(phishingIndex / phishingScenarios.length) * 100}%`;
  $("phishScore").innerHTML = `${phishingScore} <small>/ ${phishingScenarios.length}</small>`;
  $("phishSender").textContent = item.sender;
  $("phishAddress").textContent = item.address;
  $("phishSubject").textContent = item.subject;
  $("phishBody").textContent = item.body;
  $("phishHint").textContent = "Tip: Check the sender, message, and any request for personal information.";
  $("phishChoices").hidden = false;
  $("phishFeedback").hidden = true;
  $("nextPhishing").hidden = true;
  $("nextPhishing").textContent = phishingIndex === phishingScenarios.length - 1 ? "See final result →" : "Next scenario →";
  phishingAnswered = false;
}
function answerPhishing(userThinksSuspicious) {
  if (phishingAnswered) return;
  phishingAnswered = true;
  const item = phishingScenarios[phishingIndex];
  const correct = userThinksSuspicious === item.suspicious;
  if (correct) phishingScore++;
  $("phishScore").innerHTML = `${phishingScore} <small>/ ${phishingScenarios.length}</small>`;
  $("phishProgressBar").style.width = `${((phishingIndex + 1) / phishingScenarios.length) * 100}%`;
  $("phishChoices").hidden = true;
  const feedback = $("phishFeedback");
  feedback.hidden = false;
  feedback.className = `feedback-area ${correct ? "correct" : "incorrect"}`;
  feedback.textContent = `${correct ? "Correct!" : "Not quite."} ${item.explanation}`;
  $("nextPhishing").hidden = false;
}
$("phishSuspicious").addEventListener("click", () => answerPhishing(true));
$("phishLegitimate").addEventListener("click", () => answerPhishing(false));
$("nextPhishing").addEventListener("click", () => {
  if (phishingIndex < phishingScenarios.length - 1) {
    phishingIndex++;
    renderPhishingScenario();
  } else {
    $("phishProgressText").textContent = "Training completed";
    $("phishProgressBar").style.width = "100%";
    $("phishFeedback").hidden = false;
    $("phishFeedback").className = "feedback-area correct";
    $("phishFeedback").textContent = `You scored ${phishingScore} out of ${phishingScenarios.length}. Review the explanations to strengthen your phishing awareness.`;
    $("nextPhishing").hidden = true;
  }
});
$("restartPhishing").addEventListener("click", () => {
  phishingIndex = 0;
  phishingScore = 0;
  renderPhishingScenario();
});
renderPhishingScenario();

// 3. Suspicious URL checker — heuristic only; does not open or fetch the URL
const urlInput = $("urlInput");
const urlResult = $("urlResult");
const urlWarnings = $("urlWarnings");

document.querySelectorAll(".sample-link").forEach((button) => {
  button.addEventListener("click", () => {
    urlInput.value = button.dataset.url;
    urlInput.focus();
  });
});

function analyzeUrl(rawValue) {
  const warnings = [];
  const trimmed = rawValue.trim();
  if (!trimmed) return { error: "Enter a URL to analyze." };

  let parsed;
  try {
    parsed = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return { error: "This does not look like a valid URL. Check the spelling and try again." };
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { error: "Only web addresses using HTTP or HTTPS can be checked in this demo." };
  }
  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol === "http:") warnings.push("The link uses HTTP instead of HTTPS, so the connection is not encrypted in the same way as HTTPS.");
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) warnings.push("The address uses an IP address instead of a familiar domain name.");
  if (host.includes("xn--")) warnings.push("The domain contains punycode, which can sometimes be used to imitate another domain.");
  if (host.split(".").length >= 5) warnings.push("The address has many subdomain levels. Check the actual registered domain carefully.");
  if (host.includes("-") && /secure|login|verify|account|update/.test(host)) warnings.push("The domain combines hyphens with account-related words. This is worth checking carefully.");
  if (/(login|verify|urgent|account|password|wallet|gift|claim|secure)/i.test(`${host}${parsed.pathname}`)) warnings.push("The address contains words often used in account, payment, or urgency-themed messages. These words alone do not prove fraud.");
  if (trimmed.length > 100) warnings.push("The URL is unusually long. Long addresses can make the real destination harder to notice.");
  if (/(bit\\.ly|tinyurl\\.com|t\\.co|goo\\.gl|is\\.gd|cutt\\.ly)/i.test(host)) warnings.push("This appears to use a URL-shortening service, which hides the final destination.");
  if (parsed.username || parsed.password) warnings.push("The URL contains text before the @ symbol that may disguise the destination.");
  return { host, warnings };
}

function displayUrlAnalysis() {
  const result = analyzeUrl(urlInput.value);
  urlWarnings.replaceChildren();
  if (result.error) {
    urlResult.className = "url-result invalid";
    urlResult.querySelector(".url-result-icon").textContent = "!";
    urlResult.querySelector("strong").textContent = "Unable to check this address";
    urlResult.querySelector("p").textContent = result.error;
    return;
  }
  const hasWarnings = result.warnings.length > 0;
  urlResult.className = `url-result ${hasWarnings ? "caution" : "safe"}`;
  urlResult.querySelector(".url-result-icon").textContent = hasWarnings ? "!" : "✓";
  urlResult.querySelector("strong").textContent = hasWarnings ? "Caution: warning signs found" : "No basic warning signs found";
  urlResult.querySelector("p").textContent = `Domain reviewed: ${result.host}. ${hasWarnings ? "Review the indicators below before deciding what to do." : "This limited check cannot confirm that the website is safe."}`;
  if (hasWarnings) {
    result.warnings.forEach((warning) => {
      const item = document.createElement("div");
      item.className = "warning-item";
      item.textContent = warning;
      urlWarnings.appendChild(item);
    });
  } else {
    const item = document.createElement("div");
    item.className = "warning-item";
    item.textContent = "No matching warning patterns were found by this simple checker. A harmful website may still have a normal-looking address.";
    urlWarnings.appendChild(item);
  }
}
$("checkUrl").addEventListener("click", displayUrlAnalysis);
urlInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") displayUrlAnalysis();
});

// 4. Eight-question cybersecurity quiz
const quizQuestions = [
  { q: "What should you do if an unexpected message asks for your password?", options: ["Reply with your password", "Ignore the request and verify through the official service", "Forward it to friends", "Use the link in the message"], answer: 1, explain: "Never send your password in a message. Verify account issues through the official app or website." },
  { q: "Which password is generally the better choice?", options: ["12345678", "Your first name", "A long, unique passphrase", "password123"], answer: 2, explain: "A long, unique password or passphrase is harder to guess, especially when it is not reused." },
  { q: "What is phishing?", options: ["A way to back up files", "A trick used to steal information by pretending to be trustworthy", "A computer update", "A type of keyboard"], answer: 1, explain: "Phishing attempts to trick people into revealing information or taking unsafe actions." },
  { q: "What should you do before opening an unexpected link?", options: ["Click quickly", "Check the sender and destination carefully", "Share it publicly", "Turn off your antivirus"], answer: 1, explain: "Check the context and destination. When uncertain, visit the official website directly." },
  { q: "What does multi-factor authentication add?", options: ["An additional verification step", "A faster internet connection", "Unlimited storage", "A public profile"], answer: 0, explain: "MFA adds another verification factor, so a password alone may not be enough to access an account." },
  { q: "Why should you install software updates?", options: ["They always make devices faster", "They can fix security weaknesses and bugs", "They remove the need for passwords", "They make every website safe"], answer: 1, explain: "Updates often include security fixes. Install them from trusted sources." },
  { q: "A website has a padlock/HTTPS. Does that prove it is trustworthy?", options: ["Yes, always", "Only on mobile", "No, it mainly indicates an encrypted connection", "It means the website is government-owned"], answer: 2, explain: "HTTPS helps protect the connection, but scammers can also use HTTPS. Check the website and domain." },
  { q: "What is the safest response to an unexpected request for a one-time verification code?", options: ["Share it with the sender", "Post it in a group chat", "Keep it private and verify the request independently", "Save it in a public note"], answer: 2, explain: "One-time codes can let someone access your account. Never share them with another person." },
  { q: "What should you do when using public Wi-Fi?", options: ["Access every account without caution", "Avoid sensitive activities on untrusted networks or use a trusted secure connection", "Turn off your device password", "Share the network password publicly"], answer: 1, explain: "Public networks may be untrusted. Avoid sensitive activity when possible and use a trusted secure connection." },
  { q: "Why is it risky to reuse the same password on many websites?", options: ["It makes websites load slowly", "One compromised account may put other accounts at risk", "It blocks software updates", "It changes your email address"], answer: 1, explain: "If one service is breached, attackers may try the same password on your other accounts." },
  { q: "Which action is safest before downloading an attachment?", options: ["Open every attachment immediately", "Check whether you expected it and verify the sender", "Disable security tools", "Forward it to everyone"], answer: 1, explain: "Unexpected attachments can contain harmful content. Verify the message and sender before opening files." },
  { q: "What is the purpose of a software firewall?", options: ["To help control network traffic", "To increase screen brightness", "To create stronger passwords automatically", "To recover deleted photos"], answer: 0, explain: "A firewall helps monitor and control network traffic according to defined security rules." },
  { q: "What should you do if you think you entered your password on a fake website?", options: ["Ignore it", "Change the password through the official website and review account security", "Send the password to a friend", "Use the same password everywhere"], answer: 1, explain: "Change the exposed password using the genuine service, and change it anywhere else it was reused. Review account activity and enable MFA." },
  { q: "Which is a safer way to access an online banking service?", options: ["Click a random message link", "Use a saved official app or type the known official address yourself", "Search for a sponsored link and enter details immediately", "Use a link sent by an unknown number"], answer: 1, explain: "Use the official app or a known address instead of unexpected links. Check the domain carefully." }
];
let quizIndex = 0;
let quizScore = 0;
let quizLocked = false;

function renderQuizQuestion() {
  const item = quizQuestions[quizIndex];
  $("quizQuestionCount").textContent = `QUESTION ${String(quizIndex + 1).padStart(2, "0")} / ${String(quizQuestions.length).padStart(2, "0")}`;
  $("quizProgressPercent").textContent = `${Math.round((quizIndex / quizQuestions.length) * 100)}% COMPLETE`;
  $("quizProgressBar").style.width = `${(quizIndex / quizQuestions.length) * 100}%`;
  $("quizScore").innerHTML = `${quizScore} <small>/ ${quizQuestions.length}</small>`;
  $("quizQuestion").textContent = item.q;
  $("quizOptions").replaceChildren();
  $("quizFeedback").hidden = true;
  $("nextQuestion").disabled = true;
  $("nextQuestion").textContent = quizIndex === quizQuestions.length - 1 ? "View my result →" : "Next question →";
  quizLocked = false;

  item.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    const letter = document.createElement("span");
    letter.className = "option-letter";
    letter.textContent = String.fromCharCode(65 + index);
    const label = document.createElement("span");
    label.textContent = option;
    button.append(letter, label);
    button.addEventListener("click", () => chooseQuizAnswer(index));
    $("quizOptions").appendChild(button);
  });
}
function chooseQuizAnswer(selectedIndex) {
  if (quizLocked) return;
  quizLocked = true;
  const item = quizQuestions[quizIndex];
  const correct = selectedIndex === item.answer;
  if (correct) quizScore++;
  [...$("quizOptions").children].forEach((button, index) => {
    button.disabled = true;
    if (index === item.answer) button.classList.add("correct");
    else if (index === selectedIndex) button.classList.add("incorrect");
  });
  $("quizScore").innerHTML = `${quizScore} <small>/ ${quizQuestions.length}</small>`;
  const feedback = $("quizFeedback");
  feedback.hidden = false;
  feedback.className = `quiz-feedback ${correct ? "correct" : "incorrect"}`;
  feedback.textContent = `${correct ? "Correct!" : "Not quite."} ${item.explain}`;
  $("nextQuestion").disabled = false;
}
function finishQuiz() {
  $("quizQuestionArea").hidden = true;
  $("quizFinish").hidden = false;
  $("quizProgressBar").style.width = "100%";
  $("quizProgressPercent").textContent = "100% COMPLETE";
  $("quizQuestionCount").textContent = "QUIZ COMPLETED";
  $("quizFinalScore").textContent = `${quizScore} / ${quizQuestions.length}`;
  $("quizFinishTitle").textContent = quizScore >= 7 ? "Excellent work!" : quizScore >= 4 ? "Good effort!" : "Keep learning!";
  $("quizFinishText").textContent = `You answered ${quizScore} out of ${quizQuestions.length} questions correctly. Review the safety guide and try again to improve your score.`;
  $("quizScore").innerHTML = `${quizScore} <small>/ ${quizQuestions.length}</small>`;
}
$("nextQuestion").addEventListener("click", () => {
  if (quizIndex < quizQuestions.length - 1) {
    quizIndex++;
    renderQuizQuestion();
  } else {
    finishQuiz();
  }
});
$("restartQuiz").addEventListener("click", () => {
  quizIndex = 0;
  quizScore = 0;
  $("quizQuestionArea").hidden = false;
  $("quizFinish").hidden = true;
  renderQuizQuestion();
});
renderQuizQuestion();

// CSS 3D card demonstration — works with click/tap and keyboard.
const flipCard = $("flipCard");
flipCard.addEventListener("click", () => {
  const flipped = flipCard.classList.toggle("flipped");
  flipCard.setAttribute("aria-pressed", String(flipped));
});
