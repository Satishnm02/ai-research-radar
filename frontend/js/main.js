// ── Radar rings ────────────────────────────────────────────
const container = document.getElementById('radarRings');
[200, 340, 480, 620].forEach((size, i) => {
  const ring = document.createElement('div');
  ring.className = 'radar-ring';
  ring.style.cssText = `width:${size}px;height:${size}px;animation-delay:${i * 1.1}s`;
  container.appendChild(ring);
});

// ── Scroll reveal ──────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.animation = 'fadeInUp 0.7s ease-out forwards';
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.feature-card, .step-card, .problem-card, .pricing-card').forEach(el => {
  el.style.opacity = '0';
  observer.observe(el);
});

// ── FAQ ────────────────────────────────────────────────────
const FAQS = [
  { q: "What research sources does it use?", a: "arXiv, Semantic Scholar, CrossRef, and PubMed — covering 50M+ papers across all scientific disciplines." },
  { q: "How fast are results generated?", a: "Most queries complete in 15-30 seconds. The AI synthesizes up to 15 papers simultaneously using Groq's ultra-fast inference." },
  { q: "Do I need a Groq API key?", a: "The hosted version handles all API keys. For self-hosting, you need a free Groq key from console.groq.com." },
  { q: "Can I export intelligence reports?", a: "Yes — PDF, JSON, and markdown exports are available on all paid plans." },
  { q: "How accurate are the forecasts?", a: "All forecasts include explicit confidence scores (0–100%). The AI cites its reasoning based on paper evidence." },
];

const faqList = document.getElementById('faqList');
FAQS.forEach((faq, i) => {
  const item = document.createElement('div');
  item.className = 'faq-item';
  item.innerHTML = `
    <button class="faq-question" onclick="toggleFaq(this)">
      ${faq.q}
      <span class="faq-arrow">▼</span>
    </button>
    <div class="faq-answer">
      <p>${faq.a}</p>
    </div>
  `;
  faqList.appendChild(item);
});

function toggleFaq(btn) {
  const answer = btn.nextElementSibling;
  const isOpen = answer.classList.contains('open');
  document.querySelectorAll('.faq-answer.open').forEach(el => el.classList.remove('open'));
  document.querySelectorAll('.faq-question.open').forEach(el => el.classList.remove('open'));
  if (!isOpen) { answer.classList.add('open'); btn.classList.add('open'); }
}

// ── Navbar scroll ──────────────────────────────────────────
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  navbar.style.borderBottomColor = window.scrollY > 50
    ? 'rgba(0,212,255,0.15)' : 'rgba(0,212,255,0.07)';
});