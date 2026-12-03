// ===== ZYNKR MAIN SCRIPT =====
document.addEventListener('DOMContentLoaded', () => {

  // --- PRELOADER ---
  setTimeout(() => {
    const pre = document.getElementById('preloader');
    if (pre) pre.classList.add('hidden');
    setTimeout(() => pre && pre.remove(), 600);
  }, 1800);

  // --- CUSTOM CURSOR ---
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (dot && ring && window.innerWidth > 768) {
    document.addEventListener('mousemove', e => {
      dot.style.left = e.clientX - 4 + 'px'; dot.style.top = e.clientY - 4 + 'px';
      ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a,button,.service-card').forEach(el => {
      el.addEventListener('mouseenter', () => { ring.style.width = '50px'; ring.style.height = '50px'; ring.style.borderColor = 'rgba(168,85,247,.8)'; });
      el.addEventListener('mouseleave', () => { ring.style.width = '36px'; ring.style.height = '36px'; ring.style.borderColor = 'rgba(168,85,247,.4)'; });
    });
  }

  // --- NAVBAR ---
  const navbar = document.getElementById('navbar');
  const topBar = document.querySelector('.top-bar');
  const toggle = document.getElementById('mobileToggle');
  const links = document.getElementById('navLinks');
  const navAnchors = document.querySelectorAll('.nav-link');

  // --- THEME TOGGLE ---
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const savedTheme = localStorage.getItem('zynkr-theme');

  if (savedTheme) {
    document.body.setAttribute('data-theme', savedTheme);
    if (savedTheme === 'light' && themeIcon) {
      themeIcon.classList.replace('fa-sun', 'fa-moon');
    }
  }

  if (themeToggle && themeIcon) {
    themeToggle.addEventListener('click', () => {
      const isLight = document.body.getAttribute('data-theme') === 'light';
      if (isLight) {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('zynkr-theme', 'dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
      } else {
        document.body.setAttribute('data-theme', 'light');
        localStorage.setItem('zynkr-theme', 'light');
        themeIcon.classList.replace('fa-sun', 'fa-moon');
      }
    });
  }

  window.addEventListener('scroll', () => {
    const s = window.scrollY;
    if (s > 60) { navbar.classList.add('scrolled'); }
    else { navbar.classList.remove('scrolled'); }
    // back to top
    const btt = document.getElementById('backToTop');
    if (btt) { if (s > 400) btt.classList.add('visible'); else btt.classList.remove('visible'); }
  });

  if (toggle && links) {
    toggle.addEventListener('click', () => { toggle.classList.toggle('active'); links.classList.toggle('open'); });
  }
  navAnchors.forEach(a => a.addEventListener('click', () => { toggle?.classList.remove('active'); links?.classList.remove('open'); }));

  // Dropdown toggle for mobile
  document.querySelectorAll('.dropdown > .nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        link.parentElement.classList.toggle('active');
      }
    });
  });

  // Active link on scroll (homepage hash links only)
  const sections = document.querySelectorAll('section[id]');
  if (document.querySelector('.nav-link[href^="#"]')) {
    window.addEventListener('scroll', () => {
      let cur = '';
      sections.forEach(s => { if (window.scrollY >= s.offsetTop - 200) cur = s.getAttribute('id'); });
      navAnchors.forEach(a => { a.classList.remove('active'); if (a.getAttribute('href') === '#' + cur) a.classList.add('active'); });
    });
  }

  document.getElementById('backToTop')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // --- HERO CANVAS (Particle Network) ---
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], mouse = { x: null, y: null };
    function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
    resize(); window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    canvas.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

    class Particle {
      constructor() { this.reset(); }
      reset() { this.x = Math.random() * W; this.y = Math.random() * H; this.vx = (Math.random() - .5) * .5; this.vy = (Math.random() - .5) * .5; this.r = Math.random() * 2 + .5; this.o = Math.random() * .5 + .1; }
      update() { this.x += this.vx; this.y += this.vy; if (this.x < 0 || this.x > W) this.vx *= -1; if (this.y < 0 || this.y > H) this.vy *= -1; }
      draw() { ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(168,85,247,${this.o})`; ctx.fill(); }
    }

    const count = Math.min(80, Math.floor(W * H / 12000));
    for (let i = 0; i < count; i++) particles.push(new Particle());

    function animate() {
      ctx.clearRect(0, 0, W, H);
      const isLight = document.body.getAttribute('data-theme') === 'light';

      particles.forEach(p => {
        p.update();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? '#a855f7' : '#ffffff';
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            const alpha = 0.15 * (1 - d / 150);
            ctx.strokeStyle = isLight ? `rgba(168,85,247,${alpha})` : `rgba(255,255,255,${alpha})`;
            ctx.stroke();
          }
        }
        if (mouse.x) {
          const dx = particles[i].x - mouse.x, dy = particles[i].y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 200) { ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.strokeStyle = `rgba(168,85,247,${.25 * (1 - d / 200)})`; ctx.stroke(); }
        }
      }
      requestAnimationFrame(animate);
    }
    animate();
  }

  // --- ANIMATED COUNTERS ---
  function animateCounters() {
    document.querySelectorAll('.stat-number').forEach(el => {
      const target = +el.dataset.target;
      if (el.dataset.done) return;
      const dur = 2000, step = target / (dur / 16);
      let cur = 0;
      const timer = setInterval(() => {
        cur += step;
        if (cur >= target) { cur = target; clearInterval(timer); el.dataset.done = '1'; }
        el.textContent = Math.floor(cur);
      }, 16);
    });
  }

  // --- SCROLL REVEAL ---
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); if (e.target.closest('.hero-stats')) animateCounters(); } });
  }, { threshold: .15 });

  document.querySelectorAll('.section-header,.about-card,.service-card,.why-card,.process-step,.blog-card,.career-card,.contact-card,.testimonial-card,.hero-stats,.about-left,.about-right,.contact-form,.newsletter-inner').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });

  const footerWatermark = document.querySelector('.footer-watermark');
  if (footerWatermark) {
    const footerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          footerObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    footerObserver.observe(footerWatermark);
  }

  // --- SERVICES DATA ---
  const services = [
    // Digital Marketing & SEO
    { icon: 'fa-bullhorn', name: 'Digital Marketing', desc: '• Strategic Market Research\n• Competitor Gap Analysis\n• Multi-Channel Campaigns\n• Brand Identity Design\n• Data-Driven SMM\n• ROI Tracking & Analytics\n• Conversion Optimization\n• Lead Generation Funnels\n• Customer Journey Mapping\n• Performance Reporting', img: 'assets/services/digital-marketing.jpg' },
    { icon: 'fa-magnifying-glass', name: 'SEO Services', desc: '• Keyword Research & Audit\n• On-Page Optimization\n• Technical SEO Strategy\n• Backlink Building\n• Content Gap Analysis\n• Local SEO Setup\n• Site Speed Improvement\n• Mobile Optimization\n• Competitor Ranking Tracking\n• Monthly SEO Audits', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-share-nodes', name: 'Social Media Marketing', desc: '• Platform Specific Strategy\n• Content Calendar Planning\n• Engagement Growth\n• Influencer Collaboration\n• Community Management\n• Paid Social Campaigns\n• Trend Monitoring\n• Creative Visual Content\n• Hashtag Optimization\n• Analytics Tracking', img: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-map-location-dot', name: 'Local SEO', desc: '• GMB Profile Management\n• Local Citation Building\n• Reputation Management\n• Local Keyword Targeting\n• Geo-Specific Landing Pages\n• NAP Consistency Check\n• Review Monitoring\n• Local Link Building\n• Google Maps Ranking\n• Regional Market Insights', img: 'assets/services/local-seo-ranking.png' },
    { icon: 'fa-envelope-open-text', name: 'Email Marketing', desc: '• Campaign Segmentation\n• Automated Workflows\n• Personalization Strategy\n• A/B Testing Subject Lines\n• Template Design & UX\n• Drip Campaign Setup\n• Newsletter Management\n• Deliverability Audits\n• Performance Analytics\n• Subscriber Growth Plan', img: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-pen-nib', name: 'Content Writing', desc: '• SEO Optimized Articles\n• Professional Copywriting\n• Storytelling Strategy\n• Brand Voice Alignment\n• Blog Management\n• Technical Whitepapers\n• Social Media Captions\n• Newsletter Content\n• Case Study Writing\n• Proofreading & Editing', img: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-link', name: 'Guest Posting', desc: '• High Authority Outreach\n• Content Collaboration\n• Quality Link Building\n• Niche Relevant Sites\n• Brand Mention Strategy\n• Anchor Text Strategy\n• Relationship Management\n• DA/DR Site Checking\n• Natural Link Profiles\n• Traffic Growth Tactics', img: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-users', name: 'Influencer Marketing', desc: '• Niche Discovery\n• Influencer Vetting\n• Campaign Concepting\n• Contract Management\n• Creative Briefing\n• ROI Measurement\n• Brand Ambassador Programs\n• Content Co-Creation\n• Engagement Tracking\n• Scaling Global Reach', img: 'assets/services/influencer-marketing.jpg' },

    // Paid Advertisement
    { icon: 'fa-rectangle-ad', name: 'Paid Advertisement', desc: '• Strategic Ad Placement\n• Bid Management\n• Copywriting for Ads\n• Visual Ad Design\n• Performance Analysis\n• A/B Multivariate Testing\n• Audience Segmentation\n• Budget Optimization\n• Cross-Platform Strategy\n• Conversion Attribution', img: 'https://media.giphy.com/media/3oKIPEqDGUULpEU0aQ/giphy.gif', gif: true },
    { icon: 'fa-google', name: 'Google Ads (PPC)', desc: '• Keyword Bid Management\n• Search & Display Ads\n• Shopping Campaign Setup\n• YouTube Ad Integration\n• Quality Score Optimization\n• Negative Keyword Audits\n• Ad Extension Strategy\n• Landing Page Alignment\n• Conversion Tracking\n• Monthly PPC Reports', img: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Google_Ads_logo.svg', gif: true },
    { icon: 'fa-facebook', name: 'Facebook Ads (Meta)', desc: '• Pixel Setup & Tracking\n• Custom Audience Building\n• Lookalike Modeling\n• Dynamic Product Ads\n• Video Ad Production\n• Lead Form Integration\n• Campaign Scaling\n• Creative Refresh Cycles\n• Split Testing Funnels\n• CAPI Implementation', img: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg', gif: true },
    { icon: 'fa-instagram', name: 'Instagram Ads', desc: '• Reel & Story Ad Strategy\n• Visual Aesthetic Planning\n• Shopping Tag Integration\n• Influencer Ad Boosting\n• Interactive Story Ads\n• Audience Interest Targeting\n• Creative Content Studio\n• Carousel Ad Flow\n• Explainer Video Ads\n• Performance Monitoring', img: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-linkedin', name: 'Linkedin Ads', desc: '• B2B Lead Generation\n• Decision Maker Targeting\n• Sponsored Content\n• InMail Campaign Strategy\n• Talent Acquisition Ads\n• Company Page Growth\n• Thought Leadership Ads\n• Conversion Tracking\n• Audience Insights\n• High Value Networking', img: 'https://images.unsplash.com/photo-1611944212129-29977ae1398c?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-youtube', name: 'YouTube Ads', desc: '• TrueView In-Stream Ads\n• Bumper Ad Creation\n• Video Content Strategy\n• Channel Growth Planning\n• Targeted Placements\n• Viewer Retargeting\n• Call to Action Overlays\n• Storyboard Development\n• Engagement Analytics\n• Global Video Reach', img: 'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg', gif: true },
    { icon: 'fa-arrows-rotate', name: 'Remarketing Ads', desc: '• Visitor Behavior Analysis\n• Dynamic Retargeting\n• Abandoned Cart Recovery\n• Cross-Sell Campaigns\n• Frequency Cap Setup\n• Conversion Funnel Logic\n• Personalized Ad Copy\n• Segment Based Offers\n• Multi-Channel Reach\n• Lifetime Value Growth', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-hashtag', name: 'Pinterest Ads', desc: '• Visual Search Optimization\n• Pin Design & Strategy\n• E-commerce Integration\n• Keyword Pin Research\n• Idea Pin Advertising\n• Seasonal Campaign Planning\n• Analytics Attribution\n• Creative Storyboarding\n• Brand Awareness Pins\n• Shopping Ads Setup', img: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Pinterest-logo.png', gif: true },

    // Website Development
    { icon: 'fa-rotate', name: 'Website Redesign', desc: '• UI/UX Modernization\n• Site Speed Optimization\n• Responsive Re-coding\n• Content Migration\n• SEO Preservation\n• Conversion Path Audit\n• Brand Alignment\n• Security Hardening\n• Performance Testing\n• Future-Proof Tech Stack', img: 'https://media.giphy.com/media/SWoSkN6DxTszqIKEqv/giphy.gif', gif: true },
    { icon: 'fa-store', name: 'E-commerce Website', desc: '• Custom Storefront Design\n• Payment Gateway Setup\n• Inventory Management\n• Mobile Commerce Ready\n• Checkout Optimization\n• Product SEO Setup\n• Analytics Integration\n• Order Tracking Systems\n• Security Certificates\n• Scalable Hosting Plan', img: 'https://media.giphy.com/media/3oEjHWPTo7c0ajPwty/giphy.gif', gif: true },
    { icon: 'fa-wand-magic-sparkles', name: 'Creative Website', desc: '• Immersive Web Design\n• Interactive Animations\n• Custom Illustration\n• Bold Typography Choice\n• Story-Driven Layouts\n• 3D Element Integration\n• Unique User Journeys\n• High-Impact Visuals\n• Creative Copywriting\n• Brand Narrative Flow', img: 'https://media.giphy.com/media/jdPMeyv9rn0hZHh8n9/giphy.gif', gif: true },
    { icon: 'fa-wordpress', name: 'WordPress Website', desc: '• Custom Theme Coding\n• Plugin Optimization\n• WP Security Setup\n• Performance Tuning\n• CMS Training\n• SEO Plugin Config\n• Database Cleaning\n• Responsive Themes\n• Managed Backups\n• Malware Protection', img: 'https://media.giphy.com/media/qgQUggAC3Pfv687qPC/giphy.gif', gif: true },
    { icon: 'fa-shopify', name: 'Shopify Website', desc: '• Shopify Store Setup\n• App Customization\n• Theme Tweaks & Dev\n• Liquid Code Changes\n• Shopify SEO Plan\n• Catalog Import/Export\n• Social Sell Setup\n• POS Integration\n• Expert Store Launch\n• Growth Strategy', img: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Shopify_logo_2018.svg', gif: true },
    { icon: 'fa-gears', name: 'Custom Development', desc: '• API Architecture\n• Database Engineering\n• SaaS Web Apps\n• CRM Integrations\n• Backend Logic Dev\n• Cloud Infra Setup\n• Security Protocols\n• Code Quality Audits\n• Agile Deployment\n• Maintenance Support', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=500' },

    // Mobile Application Development
    { icon: 'fa-mobile-screen-button', name: 'Mobile App Development', desc: '• iOS App Development\n• Android App Development\n• Cross-Platform (Flutter/React Native)\n• UI/UX Mobile Design\n• App Store Optimization\n• Push Notification Setup\n• In-App Payment Integration\n• App Performance Tuning\n• API & Backend Integration\n• App Maintenance & Support', img: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-apple-whole', name: 'iOS App Development', desc: '• Native Swift/Objective-C\n• SwiftUI Interfaces\n• Apple Watch & iPad Apps\n• ARKit Integration\n• Core Data & CloudKit\n• App Clip Development\n• In-App Purchases\n• Apple Pay Integration\n• TestFlight Deployment\n• App Store Submission', img: 'https://images.unsplash.com/photo-1621839673705-6617adf9e890?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-robot', name: 'Android App Development', desc: '• Native Kotlin/Java\n• Jetpack Compose UI\n• Material Design 3\n• Wear OS & Tablet Apps\n• Google Play Services\n• Firebase Integration\n• Offline-First Architecture\n• Background Processing\n• Security Best Practices\n• Play Store Submission', img: 'https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-layer-group', name: 'Cross-Platform Apps', desc: '• Flutter Development\n• React Native Apps\n• Single Codebase Solutions\n• Native-Like Performance\n• Platform-Specific Tweaks\n• Hot Reload Workflow\n• Third-Party Integrations\n• Responsive Layouts\n• Automated Testing\n• CI/CD Pipeline Setup', img: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-cart-shopping', name: 'E-commerce Mobile Apps', desc: '• Product Catalog UI\n• Secure Payment Gateway\n• Order Tracking System\n• Push Notification Alerts\n• Wishlist & Cart Features\n• Multi-Language Support\n• Loyalty & Rewards Programs\n• Social Login Integration\n• Analytics Dashboard\n• Scalable Backend', img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-truck-fast', name: 'On-Demand Service Apps', desc: '• Real-Time Tracking\n• Driver/Provider Matching\n• In-App Chat & Calls\n• Rating & Review System\n• Dynamic Pricing Engine\n• Route Optimization\n• Payment Split Features\n• Admin Dashboard\n• Notification System\n• Multi-City Scaling', img: 'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-graduation-cap', name: 'EdTech & Learning Apps', desc: '• Interactive Course Player\n• Live Class Integration\n• Progress Tracking\n• Quiz & Assessment Engine\n• Certificate Generation\n• Discussion Forums\n• Offline Content Access\n• Gamification Features\n• Parent Dashboard\n• Multi-Language Support', img: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-heartbeat', name: 'Healthcare & Fitness Apps', desc: '• Telemedicine Integration\n• Appointment Scheduling\n• Health Data Tracking\n• Wearable Device Sync\n• HIPAA Compliance\n• Prescription Management\n• Workout & Diet Plans\n• Video Consultation\n• EHR/EMR Integration\n• Patient Portal', img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-comments', name: 'Social & Chat Apps', desc: '• Real-Time Messaging\n• Voice & Video Calls\n• Group Chat Features\n• Media Sharing\n• End-to-End Encryption\n• User Profiles & Feed\n• Story/Status Features\n• Content Moderation\n• Push Notifications\n• Scalable Architecture', img: 'https://images.unsplash.com/photo-1611606063065-ee7946f0787a?auto=format&fit=crop&q=80&w=500' },

    // Business Strategy
    { icon: 'fa-rocket', name: 'Business Development', desc: '• Market Entry Strategy\n• Growth Hacking Plans\n• Partnership Outreach\n• Sales Funnel Dev\n• Revenue Modeling\n• Competitive Edge Plan\n• Scalability Audits\n• Lead Sourcing\n• Pitch Deck Design\n• Long-term Roadmap', img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-route', name: 'ROI-Based Roadmap', desc: '• Investment Tracking\n• Profit Margin Audit\n• Efficiency Strategy\n• Cost-Benefit Analysis\n• KPI Definitions\n• Performance Review\n• Resource Allocation\n• Cash Flow Planning\n• Growth Forecasting\n• Risk Assessment', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-chess', name: '360 Business Plan', desc: '• Comprehensive Audit\n• Operational Strategy\n• Marketing Alignment\n• Financial Projections\n• Team Structure Plan\n• Tech Stack Choice\n• Branding Overhaul\n• Customer Retention\n• Market Expansion\n• Exit Strategy Prep', img: 'assets/services/360-business-plan.png', gif: true },
    { icon: 'fa-comments', name: 'Business Consultation', desc: '• Expert Strategy Calls\n• Problem Solving Ops\n• Tech Stack Advice\n• Hiring Strategies\n• Workflow Automation\n• Scaling Assistance\n• Mergers & Acquisitions\n• Legal Compliance\n• Investor Readiness\n• Brand Strategy', img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-star-half-stroke', name: 'Reputation Management', desc: '• Review Monitoring\n• PR Outreach\n• Crisis Management\n• Review Generation\n• Search Clean Up\n• Positive Mentions\n• Customer Feedback\n• Brand Sentiment\n• Social Proofing\n• Trust Building', img: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&q=80&w=500' },
    { icon: 'fa-video', name: 'Video Production', desc: '• Script Writing\n• High-end Filming\n• Motion Graphics\n• Color Grading\n• Voiceover Talent\n• Ad Production\n• Social Media Shorts\n• Corporate Videos\n• Testimonial Shoots\n• Viral Content Dev', img: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&q=80&w=500' }
  ];
  // Note: Comprehensive list of 30+ specialized digital services.
  const sg = document.getElementById('servicesGrid');
  if (sg) {
    sg.innerHTML = services.map(s => {
      const slug = 'svc-' + s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      return `
    <div class="service-card" id="${slug}">
      ${s.gif
        ? `<div class="service-card-img service-card-img--gif"><img src="${s.img}" alt="${s.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:12px;"></div>`
        : `<div class="service-card-img" style="background-image: url('${s.img}')"></div>`
      }
      <div class="service-card-icon"><i class="fas ${s.icon}"></i></div>
      <h4><a href="#contact" class="seo-link" style="color:inherit;text-decoration:none" aria-label="Learn more about ${s.name}">${s.name}</a></h4>
      <p>${s.desc.replace(/\n/g, '<br>')}</p>
      <a href="https://wa.me/916304037393?text=I'm%20interested%20in%20${encodeURIComponent(s.name)}" target="_blank" class="learn-more" style="text-decoration:none">Learn More <i class="fas fa-arrow-right"></i></a>
    </div>
  `;
    }).join('');
    sg.querySelectorAll('.service-card').forEach(c => { c.classList.add('reveal'); observer.observe(c); });
  }

  // --- PROCESS DATA ---
  const steps = [
    { n: 1, t: 'Discovery', d: 'Understanding your goals & audience', img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=500' },
    { n: 2, t: 'Strategy', d: 'Crafting a winning game plan', img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=500' },
    { n: 3, t: 'Planning', d: 'Detailed roadmap & resource allocation', img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=500' },
    { n: 4, t: 'Development', d: 'Building with precision & care', img: 'https://media.giphy.com/media/qgQUggAC3Pfv687qPC/giphy.gif', gif: true },
    { n: 5, t: 'Launch', d: 'Going live with confidence', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=500' },
    { n: 6, t: 'Optimization', d: 'Data-driven continuous improvement', img: 'https://media.giphy.com/media/3oKIPEqDGUULpEU0aQ/giphy.gif', gif: true }
  ];
  const pt = document.getElementById('processTimeline');
  if (pt) {
    pt.innerHTML = steps.map(s => `
    <div class="process-step">
      ${s.gif
        ? `<div class="step-img step-img--gif"><img src="${s.img}" alt="${s.t}" style="width:100%;height:140px;object-fit:contain;border-radius:12px;background:#0f0520;"></div>`
        : `<div class="step-img" style="background-image: url('${s.img}')"></div>`
      }
      <div class="step-number">${s.n}</div>
      <div class="step-content">
        <h4>${s.t}</h4>
        <p>${s.d}</p>
      </div>
    </div>
  `).join('');
    pt.querySelectorAll('.process-step').forEach(s => { s.classList.add('reveal'); observer.observe(s); });
  }

  // --- INDUSTRIES DATA ---
  const industries = [
    { icon: 'fa-truck-medical', title: 'Healthcare', desc: 'Hospitals · Clinics · Pharma' },
    { icon: 'fa-graduation-cap', title: 'Education & EdTech', desc: 'Schools · Universities · LMS' },
    { icon: 'fa-laptop-code', title: 'IT & ITES', desc: 'Software · SaaS · Services' },
    { icon: 'fa-building', title: 'Real Estate', desc: 'Builders · Developers · Plots' },
    { icon: 'fa-building-columns', title: 'Fintech & Banking', desc: 'Insurance · Trading · NBFC' },
    { icon: 'fa-solar-panel', title: 'Solar Energy', desc: 'Panels · Installation · EPC' },
    { icon: 'fa-cart-shopping', title: 'E-Commerce & D2C', desc: 'Marketplace · Retail · Shopify' },
    { icon: 'fa-industry', title: 'Manufacturing', desc: 'Industrial · B2B · Export' },
    { icon: 'fa-wand-magic-sparkles', title: 'Fashion & Beauty', desc: 'Brands · Salons · D2C' },
    { icon: 'fa-hand-holding-heart', title: 'NGOs & Social Impact', desc: 'Donations · Awareness' },
    { icon: 'fa-film', title: 'Entertainment', desc: 'Media · Events · OTT' },
    { icon: 'fa-users-gear', title: 'Human Resources', desc: 'Recruitment · Staffing · HR Tech' }
  ];
  const ig = document.getElementById('industriesGrid');
  if (ig) {
    ig.innerHTML = industries.map(i => `
    <div class="industry-card">
      <div class="industry-icon"><i class="fas ${i.icon}"></i></div>
      <h4>${i.title}</h4>
      <p>${i.desc}</p>
    </div>
  `).join('');
    ig.querySelectorAll('.industry-card').forEach(c => { c.classList.add('reveal'); observer.observe(c); });
  }


  // --- CLIENTS ---
  const clients = [
    { name: 'MOSO', img: 'assets/clients/client_logo_pawan.png' },
    { name: 'Pawan Homeo Clinic', img: 'assets/clients/client_logo_moso.jpg' },
    { name: 'Crossroads Media', img: 'assets/clients/crossroads.png' },
    { name: 'Sportz Bar', img: 'assets/clients/sportzbar.png', style: 'transform: scale(1.45);' },
    { name: 'SSA Data Solutions', img: 'assets/clients/ssa.png' },
    { name: 'FTP', img: 'assets/clients/ftp.jpg' },
    { name: 'XplorePro', img: 'assets/clients/xplorepro.png' },
    { name: 'Digit Institute', img: 'assets/clients/digit.png' },
    { name: 'Asquare Services', img: 'assets/clients/asquare.png' },
    { name: 'Karan Luxury Co-Living', img: 'assets/clients/karanluxury.png' },
    { name: 'Myra Luxury Living', img: 'assets/clients/myra.png' },
    { name: 'Hola Tap Room', img: 'assets/clients/holataproom.png' },
    { name: 'Maestro Global University', img: 'assets/clients/maestro.png' },
    { name: 'Don Bosco High School', img: 'assets/clients/donbosco.png' },
    { name: 'Road Jets', img: 'assets/clients/roadjets.png' }
  ];
  const cgEl = document.getElementById('clientsGrid');
  if (cgEl) {
    cgEl.innerHTML = clients.map(c => `
    <div class="client-cell" title="${c.name}">
      <img src="${c.img}" alt="Zynkr Client - ${c.name}" class="client-img" loading="eager" decoding="async" onerror="this.style.display='none';this.parentElement.innerHTML='<span class=\\'client-cell-fallback\\'>${c.name}</span>'" ${c.style ? `style="${c.style}"` : ''}>
    </div>
  `).join('');
  }

  // --- TESTIMONIALS ---
  const testimonials = [
    { name: 'Rahul Verma', role: 'Hyderabad, India', text: 'Working with <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> completely changed our online presence. Within 45 days, we started getting consistent leads from Instagram and Google Ads. Their creative strategy and ad targeting really helped us grow our business.', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80' },
    { name: 'Emily Carter', role: 'Texas, USA', text: 'We struggled to get quality enquiries before connecting with <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a>. Their team optimized our campaigns and helped us generate real customers instead of just likes and followers.', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80' },
    { name: 'Arjun Reddy', role: 'Bangalore, India', text: 'The branding and ad creatives created by <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> gave our business a premium look. We noticed increased engagement, more website visits, and better customer trust within the first month.', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80' },
    { name: 'Sophia Williams', role: 'California, USA', text: 'Our sales improved significantly after running Meta Ads with <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a>. The team understands audience targeting very well and focuses on ROI-driven marketing strategies.', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' },
    { name: 'Karan Malhotra', role: 'Mumbai, India', text: 'Professional team, fast support, and excellent marketing knowledge. <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> helped us increase our brand awareness and generated quality business enquiries consistently.', img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80' },
    { name: 'Michael Johnson', role: 'New York, USA', text: 'The best thing about <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> is their creativity. Their designs, ad copies, and campaign planning helped our brand stand out from competitors.', img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80' },
    { name: 'Sneha Kapoor', role: 'Pune, India', text: 'We started getting daily leads after partnering with <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a>. Their performance marketing strategies are result-oriented and perfect for growing businesses.', img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80' },
    { name: 'Daniel Brown', role: 'Florida, USA', text: 'Amazing experience with <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a>. They handled our social media and ad campaigns professionally, and we saw a major boost in customer engagement.', img: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&w=150&q=80' },
    { name: 'Vikram Singh', role: 'Delhi, India', text: 'Our business visibility improved a lot because of <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a>. Their digital marketing strategies helped us reach the right audience and improve conversions.', img: 'https://images.unsplash.com/photo-1552058544-f2b08422138a?auto=format&fit=crop&w=150&q=80' },
    { name: 'Olivia Martinez', role: 'Chicago, USA', text: 'From branding to lead generation, <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> delivered everything perfectly. Their team is dedicated, creative, and focused on measurable results.', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80' },
    { name: 'Rohit Sharma', role: 'Chennai, India', text: 'The ROI we received from campaigns managed by <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> was beyond our expectations. They know how to turn ad spend into real business growth.', img: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=150&q=80' },
    { name: 'Jessica Taylor', role: 'Seattle, USA', text: 'We loved the way <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> understands business goals and creates customized marketing strategies. Their campaigns helped us attract more customers.', img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80' },
    { name: 'Priya Nair', role: 'Kochi, India', text: 'Excellent service and impressive creativity. <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a> helped us build a strong online identity and increase trust among customers.', img: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&w=150&q=80' },
    { name: 'Ethan Wilson', role: 'New Jersey, USA', text: 'After working with <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a>, our Instagram page started growing organically along with paid reach. Their content strategy and ad management are outstanding.', img: 'https://images.unsplash.com/photo-1488161628813-04466f872507?auto=format&fit=crop&w=150&q=80' },
    { name: 'Ankit Mehra', role: 'Ahmedabad, India', text: 'Highly satisfied with the results delivered by <a href="https://zynkr.online?utm_source=chatgpt.com" target="_blank" class="cyan-link">Zynkr</a>. We received more enquiries, better engagement, and improved brand awareness within a short period.', img: 'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=150&q=80' }
  ];
  const tc = document.getElementById('testimonialsCarousel');
  const cd = document.getElementById('carouselDots');
  const tg = document.getElementById('testimonialsGrid');
  const renderTestimonialCard = (t) => `
    <div class="testimonial-card">
      <div class="testimonial-stars">${'<i class="fas fa-star"></i> '.repeat(5)}</div>
      <p class="testimonial-text">"${t.text}"</p>
      <div class="testimonial-author">
        <div class="testimonial-info"><h5>${t.name}</h5><span>${t.role}</span></div>
      </div>
    </div>
  `;
  if (tg) {
    tg.innerHTML = testimonials.map(renderTestimonialCard).join('');
    tg.querySelectorAll('.testimonial-card').forEach(c => { c.classList.add('reveal'); observer.observe(c); });
  }
  if (tc && cd) {
    tc.innerHTML = testimonials.map(renderTestimonialCard).join('');
    // dots
    const perView = window.innerWidth > 1024 ? 3 : window.innerWidth > 768 ? 2 : 1;
    const totalDots = Math.ceil(testimonials.length / perView);
    for (let i = 0; i < totalDots; i++) {
      const d = document.createElement('button');
      d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', `Slide ${i + 1}`);
      d.addEventListener('click', () => {
        const card = tc.querySelector('.testimonial-card');
        const cardW = card ? card.getBoundingClientRect().width + 24 : tc.clientWidth / perView;
        tc.scrollTo({ left: cardW * perView * i, behavior: 'smooth' });
        cd.querySelectorAll('.carousel-dot').forEach(x => x.classList.remove('active'));
        d.classList.add('active');
      });
      cd.appendChild(d);
    }

    // Auto-scroll
    let curr = 0;
    setInterval(() => {
      curr = (curr + 1) % totalDots;
      cd.querySelectorAll('.carousel-dot')[curr]?.click();
    }, 5000);
  }

  // --- BLOG DATA ---
  const blogs = [
    { tag: 'AI Marketing', title: 'How AI is Revolutionizing Digital Marketing in 2026', desc: 'Discover the latest AI-powered marketing strategies transforming businesses worldwide.', date: 'May 10, 2026', read: '5 min', img: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=500', link: 'blog-ai-marketing.html' },
    { tag: 'SEO', title: 'Top 10 SEO Strategies to Dominate Search Rankings', desc: 'Master the art of search engine optimization with proven techniques.', date: 'May 8, 2026', read: '7 min', img: 'https://images.unsplash.com/photo-1558403194-611308249627?auto=format&fit=crop&q=80&w=500', link: 'blog-seo-strategies.html' },
    { tag: 'SaaS', title: 'Building Scalable SaaS Products: A Complete Guide', desc: 'From ideation to launch — everything you need to build a successful SaaS product.', date: 'May 5, 2026', read: '10 min', img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=500', link: 'blog-saas-guide.html' },
    { tag: 'Branding', title: 'The Psychology of Brand Colors & Visual Identity', desc: 'Learn how strategic color choices can transform your brand perception.', date: 'May 3, 2026', read: '4 min', img: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=500', link: 'blog-brand-colors.html' },
    { tag: 'Automation', title: 'Marketing Automation: Save Time & Scale Fast', desc: 'Automate repetitive tasks and focus on what truly matters for growth.', date: 'May 1, 2026', read: '6 min', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=500', link: 'blog-marketing-automation.html' },
    { tag: 'Social Media', title: 'Social Media Trends That Will Define 2026', desc: 'Stay ahead of the curve with these emerging social media trends.', date: 'Apr 28, 2026', read: '5 min', img: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=500', link: 'blog-social-media.html' }
  ];
  const bg = document.getElementById('blogGrid');
  if (bg) {
    bg.innerHTML = blogs.map(b => `
    <div class="blog-card" onclick="window.location.href='${b.link}'" style="cursor:pointer;">
      <div class="blog-thumb" style="background-image: url('${b.img}')"></div>
      <div class="blog-body">
        <span class="blog-tag">${b.tag}</span>
        <h4><a href="${b.link}" style="color:inherit;text-decoration:none" aria-label="Read article: ${b.title}" onclick="event.stopPropagation();">${b.title}</a></h4>
        <p>${b.desc}</p>
        <div class="blog-meta"><span><i class="far fa-calendar"></i> ${b.date}</span><span><i class="far fa-clock"></i> ${b.read}</span></div>
      </div>
    </div>
  `).join('');
    bg.querySelectorAll('.blog-card').forEach(c => { c.classList.add('reveal'); observer.observe(c); });
  }

  // --- CAREERS DATA ---
  const careers = [
    { icon: 'fa-laptop-code', title: 'Full Stack Developer', type: 'Full-time', loc: 'Hyderabad', desc: 'Build scalable web applications using modern technologies.' },
    { icon: 'fa-bezier-curve', title: 'UI/UX Designer', type: 'Full-time', loc: 'Hybrid', desc: 'Create stunning user interfaces and seamless experiences.' },
    { icon: 'fa-magnifying-glass-dollar', title: 'Digital Marketing Specialist', type: 'Full-time', loc: 'Hyderabad', desc: 'Plan and execute data-driven marketing campaigns.' },
    { icon: 'fa-brain', title: 'AI/ML Engineer', type: 'Full-time', loc: 'Remote', desc: 'Develop and deploy AI-powered solutions for clients.' },
    { icon: 'fa-pen-nib', title: 'Content Strategist', type: 'Full-time', loc: 'Hybrid', desc: 'Craft compelling content strategies that drive engagement.' },
    { icon: 'fa-handshake', title: 'Business Development Executive', type: 'Full-time', loc: 'Hyderabad', desc: 'Drive growth by building strategic partnerships.' }
  ];
  const cg = document.getElementById('careersGrid');
  if (cg) {
    cg.innerHTML = careers.map(c => `
    <div class="career-card">
      <div class="career-card-icon"><i class="fas ${c.icon}"></i></div>
      <h4>${c.title}</h4>
      <div class="career-meta"><span><i class="fas fa-briefcase"></i> ${c.type}</span><span><i class="fas fa-map-pin"></i> ${c.loc}</span></div>
      <p>${c.desc}</p>
      <a href="#contact" class="career-apply">Apply Now <i class="fas fa-arrow-right"></i></a>
    </div>
  `).join('');
    cg.querySelectorAll('.career-card').forEach(c => { c.classList.add('reveal'); observer.observe(c); });
  }

  // --- FORM HANDLING (Email Sending via Web3Forms with Hidden iFrame) ---
  const web3AccessKey = 'cee9b156-146d-41ff-96d7-7e0d909f3c2a';

  // Create a hidden iframe to capture the form response without redirecting the page
  const iframe = document.createElement('iframe');
  iframe.name = 'hidden_iframe';
  iframe.id = 'hidden_iframe';
  iframe.style.display = 'none';
  document.body.appendChild(iframe);

  function handleFormSubmit(formId, successTitle, successMsg) {
    const formEl = document.getElementById(formId);
    if (!formEl) return;
    
    // Configure form for native submission to the iframe (hybrid routing)
    if (formId === 'modalForm') {
      // Use Basin endpoint for file uploads (Careers Form)
      formEl.action = 'https://usebasin.com/f/40a1227fff8c';
    } else {
      // Use Web3Forms for text-only forms (Contact & Newsletters)
      formEl.action = 'https://api.web3forms.com/submit';
    }
    formEl.method = 'POST';
    formEl.target = 'hidden_iframe';
    if (formEl.querySelector('input[type="file"]')) {
      formEl.enctype = 'multipart/form-data';
    }

    // Handle file upload input change to update label text dynamically
    const fileInput = formEl.querySelector('input[type="file"]');
    const fileLabelText = formEl.querySelector('#fileLabelText');
    if (fileInput && fileLabelText) {
      fileInput.addEventListener('change', (e) => {
        const filename = e.target.files[0]?.name;
        if (filename) {
          fileLabelText.textContent = `Selected: ${filename}`;
          fileInput.parentElement.querySelector('.file-upload-label').style.borderColor = 'var(--cyan)';
          fileInput.parentElement.querySelector('.file-upload-label').style.color = 'var(--cyan)';
        } else {
          fileLabelText.textContent = 'Upload Updated Resume (PDF/Doc)';
          fileInput.parentElement.querySelector('.file-upload-label').style.borderColor = 'rgba(168, 85, 247, 0.4)';
          fileInput.parentElement.querySelector('.file-upload-label').style.color = 'var(--white)';
        }
      });
    }

    // Add hidden access_key field ONLY for Web3Forms submissions
    if (formId !== 'modalForm' && !formEl.querySelector('input[name="access_key"]')) {
      const keyInput = document.createElement('input');
      keyInput.type = 'hidden';
      keyInput.name = 'access_key';
      keyInput.value = web3AccessKey;
      formEl.appendChild(keyInput);
    }
    
    let isSubmitting = false;

    formEl.addEventListener('submit', () => {
      isSubmitting = true;
      const btn = formEl.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      btn.disabled = true;

      // The iframe onload event fires when FormSubmit responds
      iframe.onload = () => {
        if (isSubmitting) {
          isSubmitting = false;
          
          // Show Success Popup
          const suc = document.createElement('div');
          suc.className = 'form-success show';
          suc.innerHTML = `<div class="form-success-inner"><div class="form-success-icon"><i class="fas fa-check"></i></div><h3>${successTitle}</h3><p>${successMsg}</p></div>`;
          document.body.appendChild(suc);
          formEl.reset();
          if (fileInput && fileLabelText) {
            fileLabelText.textContent = 'Upload Updated Resume (PDF/Doc)';
            fileInput.parentElement.querySelector('.file-upload-label').removeAttribute('style');
          }
          
          if (formId === 'modalForm' && typeof closeModal === 'function') {
            closeModal();
          }
          
          setTimeout(() => { suc.classList.remove('show'); setTimeout(() => suc.remove(), 400); }, 6000);
          
          btn.innerHTML = originalText;
          btn.disabled = false;
        }
      };
    });
  }

  handleFormSubmit('contactForm', 'Message Sent!', 'We\'ll get back to you within 24 hours.');
  handleFormSubmit('newsletterForm', 'Subscribed!', 'Welcome to the Zynkr community.');
  handleFormSubmit('modalForm', 'Request Received!', 'We will be in touch shortly.');

  // --- LIVE CHAT (AI Automation) ---
  const chatHTML = `
  <div class="chat-bubble" id="chatBubble">
    <div class="chat-notification" id="chatNotif">1</div>
    <button class="chat-toggle" id="chatToggle"><i class="fas fa-comment-dots" id="chatIcon"></i></button>
    <div class="chat-window" id="chatWindow">
      <div class="chat-header">
        <div class="chat-header-avatar"><i class="fas fa-robot"></i></div>
        <div class="chat-header-info">
          <h5>Zynkr AI Assistant</h5>
          <span><span class="chat-header-dot"></span> Online — replies instantly</span>
        </div>
        <button class="chat-close-btn" id="chatCloseBtn"><i class="fas fa-times"></i></button>
      </div>
      <div class="chat-body" id="chatBody"></div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', chatHTML);

  // ---- Chat Flow Data ----
  const chatFlow = {
    start: {
      msg: "Hi there! 👋 I'm Zynkr's AI Assistant.\n\nHow can I help you today? Pick an option below 👇",
      options: [
        { label: '📈 Digital Marketing', next: 'marketing' },
        { label: '🌐 Website Development', next: 'website' },
        { label: '📱 Mobile App Development', next: 'mobile' },
        { label: '🔍 SEO Services', next: 'seo' },
        { label: '💰 Pricing & Packages', next: 'pricing' },
        { label: '🤖 AI Automation', next: 'ai' },
        { label: '📞 Talk to an Expert', next: 'expert' },
        { label: '❓ Something Else', next: 'other' }
      ]
    },
    marketing: {
      msg: "📊 Great choice! We run high-ROI campaigns on:\n\n• Google Ads & PPC\n• Facebook & Instagram Ads\n• LinkedIn & YouTube Ads\n• Email & Influencer Marketing\n\nAll strategies are data-driven and tailored to your business goals. 🚀",
      options: [
        { label: '💬 WhatsApp Us', action: 'whatsapp', msg: "Hi Zynkr! I'm interested in Digital Marketing services." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    },
    website: {
      msg: "🌐 We build stunning, high-performance websites:\n\n• WordPress & Shopify Stores\n• Custom Web Applications\n• SaaS & E-commerce Platforms\n• Landing Pages & Portfolios\n\nEvery site is mobile-first, SEO-ready & conversion-optimized. 💎",
      options: [
        { label: '💬 WhatsApp Us', action: 'whatsapp', msg: "Hi Zynkr! I'm interested in Website Development." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    },
    mobile: {
      msg: "📱 We build all kinds of mobile applications:\n\n• Native iOS & Android Apps\n• Cross-Platform (Flutter & React Native)\n• E-commerce & On-Demand Service Apps\n• EdTech, Healthcare & Social/Chat Apps\n\nFrom UI/UX design to App Store & Play Store launch! 🚀",
      options: [
        { label: '💬 WhatsApp Us', action: 'whatsapp', msg: "Hi Zynkr! I'm interested in Mobile App Development." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    },
    seo: {
      msg: "🔍 Our SEO services cover everything:\n\n• Keyword Research & Audit\n• On-Page & Technical SEO\n• Link Building & Guest Posts\n• Local SEO & Google Maps\n• Monthly Rank Tracking\n\n📈 Clients see results within 60–90 days!",
      options: [
        { label: '🎯 Get Free SEO Audit', action: 'whatsapp', msg: "Hi Zynkr! I'd like a free SEO audit for my website." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    },
    pricing: {
      msg: "💰 Our packages are flexible & result-focused:\n\n• 🟢 Starter — ₹15,000/mo\n• 🔵 Growth — ₹30,000/mo\n• 🟣 Enterprise — Custom\n\nAll plans include dedicated support & monthly reports. Let's find the right fit for you!",
      options: [
        { label: '💬 Get Custom Quote', action: 'whatsapp', msg: "Hi Zynkr! I'd like to know about your pricing & packages." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    },
    ai: {
      msg: "🤖 Our AI Automation solutions include:\n\n• AI Chatbots & Virtual Assistants\n• Marketing Automation Workflows\n• CRM & Lead Scoring Automation\n• AI-Powered Content Generation\n• Intelligent Analytics Dashboards\n\nSave time, cut costs & scale faster with AI! ⚡",
      options: [
        { label: '💬 WhatsApp Us', action: 'whatsapp', msg: "Hi Zynkr! I'm interested in AI Automation solutions." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    },
    expert: {
      msg: "🙌 Our experts are ready to speak with you!\n\nChoose the most convenient way to connect and we'll get back to you right away. ⚡",
      options: [
        { label: '💬 WhatsApp Now', action: 'whatsapp', msg: "Hi Zynkr! I'd like to speak with an expert." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    },
    other: {
      msg: "No worries! 😊 Our team can help with anything digital — just reach out and we'll guide you in the right direction! 🎯",
      options: [
        { label: '💬 WhatsApp Us', action: 'whatsapp', msg: "Hi Zynkr! I have a query and need some help." },
        { label: '📞 Call Us Now', action: 'call' },
        { label: '🔙 Back to Menu', next: 'start' }
      ]
    }
  };

  const chatBody   = document.getElementById('chatBody');
  const chatToggle = document.getElementById('chatToggle');
  const chatWindow = document.getElementById('chatWindow');
  const chatNotif  = document.getElementById('chatNotif');
  const chatIcon   = document.getElementById('chatIcon');
  const chatCloseBtn = document.getElementById('chatCloseBtn');

  // Show notification badge after 4 s
  setTimeout(() => chatNotif?.classList.add('visible'), 4000);

  function addBotMsg(text) {
    return new Promise(resolve => {
      const typing = document.createElement('div');
      typing.className = 'chat-typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      chatBody.appendChild(typing);
      chatBody.scrollTop = chatBody.scrollHeight;
      setTimeout(() => {
        typing.remove();
        const el = document.createElement('div');
        el.className = 'chat-msg';
        el.innerHTML = text.replace(/\n/g, '<br>');
        chatBody.appendChild(el);
        chatBody.scrollTop = chatBody.scrollHeight;
        resolve();
      }, 1100);
    });
  }

  function addUserMsg(text) {
    const el = document.createElement('div');
    el.className = 'chat-user-msg';
    el.textContent = text;
    chatBody.appendChild(el);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function showOptions(options) {
    const wrap = document.createElement('div');
    wrap.className = 'chat-quick-replies';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'chat-quick-reply';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => { wrap.remove(); handleOption(opt); });
      wrap.appendChild(btn);
    });
    chatBody.appendChild(wrap);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function handleOption(opt) {
    if (opt.action === 'whatsapp') {
      addUserMsg(opt.label);
      const waText = opt.msg || "Hi! I'd like to know more about Zynkr's services.";
      addBotMsg("Connecting you to WhatsApp now... 💬 Our team will respond within minutes!").then(() => {
        showOptions([{ label: '🔙 Back to Menu', next: 'start' }]);
      });
      setTimeout(() => window.open(`https://wa.me/916304037393?text=${encodeURIComponent(waText)}`, '_blank'), 600);
    } else if (opt.action === 'call') {
      addUserMsg(opt.label);
      addBotMsg("📞 Initiating your call now... We look forward to speaking with you!").then(() => {
        showOptions([{ label: '🔙 Back to Menu', next: 'start' }]);
      });
      setTimeout(() => window.location.href = 'tel:+916304037393', 600);
    } else if (opt.next) {
      addUserMsg(opt.label);
      const step = chatFlow[opt.next];
      if (step) addBotMsg(step.msg).then(() => showOptions(step.options));
    }
  }

  function startChat() {
    chatBody.innerHTML = '';
    const step = chatFlow.start;
    addBotMsg(step.msg).then(() => showOptions(step.options));
  }

  chatToggle.addEventListener('click', () => {
    const isOpen = chatWindow.classList.toggle('open');
    chatIcon.className = isOpen ? 'fas fa-times' : 'fas fa-comment-dots';
    if (isOpen) {
      chatNotif?.classList.remove('visible');
      if (!chatBody.hasChildNodes()) startChat();
    }
  });

  chatCloseBtn?.addEventListener('click', () => {
    chatWindow.classList.remove('open');
    chatIcon.className = 'fas fa-comment-dots';
  });

  // --- SMOOTH SCROLL ---
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });

  // --- HERO TEXT ANIMATIONS ---
  const heroReveals = document.querySelectorAll('.hero-content .reveal-up');
  setTimeout(() => {
    heroReveals.forEach(el => el.classList.add('active'));
  }, 100);

  // Dynamic Typing Effect
  const dynamicText = document.getElementById('dynamicText');
  const words = ['Innovation', 'Excellence', 'Growth', 'Success', 'Transformation'];
  let wordIndex = 0, charIndex = 0, isDeleting = false;

  function type() {
    const currentWord = words[wordIndex];
    if (isDeleting) {
      dynamicText.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      dynamicText.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    let speed = isDeleting ? 100 : 200;
    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      speed = 2000; // Pause at end
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      speed = 500;
    }

    setTimeout(type, speed);
  }
  if (dynamicText) type();

}); // end DOMContentLoaded

// --- COOKIE CONSENT ---
const cc = document.getElementById('cookieConsent');
const acceptBtn = document.getElementById('acceptAll');
const rejectBtn = document.getElementById('rejectAll');
if (cc && !localStorage.getItem('cookieConsent')) {
  setTimeout(() => cc.classList.add('show'), 2000);
}
acceptBtn?.addEventListener('click', () => {
  localStorage.setItem('cookieConsent', 'accepted');
  cc.classList.remove('show');
});

// --- CONTACT MODAL LOGIC ---
const modal = document.getElementById('contactModal');
const modalClose = document.getElementById('modalClose');
const modalOverlay = document.getElementById('modalOverlay');
let modalShown = sessionStorage.getItem('modalShown') || false;

function openModal() {
  if (modal) modal.classList.add('active');
}

function closeModal() {
  if (modal) modal.classList.remove('active');
}

modalClose?.addEventListener('click', closeModal);
modalOverlay?.addEventListener('click', closeModal);

window.addEventListener('scroll', () => {
  if (!modalShown) {
    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    if (scrollPercent > 25) {
      openModal();
      modalShown = true;
      sessionStorage.setItem('modalShown', 'true');
    }
  }
});

// Trigger modal on specific buttons if needed, otherwise let #contact scroll naturally

rejectBtn?.addEventListener('click', () => {
  localStorage.setItem('cookieConsent', 'rejected');
  cc.classList.remove('show');
});
