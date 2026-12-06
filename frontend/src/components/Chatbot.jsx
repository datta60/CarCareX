import { useState, useRef, useEffect } from 'react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

// Normalize text: lowercase, remove punctuation, collapse whitespace
const normalize = (raw) => {
  const renderFormattedText = (text) => {
    if (!text) return null;
    const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} style={{ color: '#FFFFFF', fontWeight: 600 }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (raw || '')
    .toLowerCase()
    .trim()
    .replace(/[!?,.।:;'"()\[\]{}*~`^#$@%&_+=<>/\\|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

// Precise whole-word match
const hasWord = (text, word) => {
  const re = new RegExp(`(^|\\s)${word}(\\s|$)`, 'i');
  return re.test(text);
};

const hasAnyWord = (text, words) => {
  return words.some(w => hasWord(text, w));
};

const containsPhrase = (text, phrases) => {
  return phrases.some(p => text.includes(p));
};

export const Chatbot = ({ onNavigate, isAuthPage = false }) => {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastTopic, setLastTopic] = useState('menu');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello${user?.name ? ', ' + user.name.split(' ')[0] : ''}! 👋 Welcome to Speed Auto Care.

I am your local Speed Auto Care Assistant. Here is what I can help you with:
• **Speed Auto Care features** — Platform overview & how each tool works
• **Booking a service** — How to submit a repair request with problem symptoms
• **Tracking service status** — Monitoring your 6-stage repair progress
• **Vehicle maintenance** — General care for engine oil, brakes, tyres, battery & AC

What would you like to know today?`,
    },
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  useEffect(() => {
    const onToggle = () => setIsOpen((prev) => !prev);
    window.addEventListener('carcarex-toggle-chatbot', onToggle);
    const renderFormattedText = (text) => {
    if (!text) return null;
    const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} style={{ color: '#FFFFFF', fontWeight: 600 }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return () => window.removeEventListener('carcarex-toggle-chatbot', onToggle);
  }, []);

  const getResponse = (raw) => {
    const text = normalize(raw);

    // ── 1. FEATURES / PLATFORM OVERVIEW (Checked before greetings) ──
    const featurePhrases = [
      'Speed Auto Care feature', 'Speed Auto Care features', 'feature', 'features',
      'what is Speed Auto Care', 'what does Speed Auto Care do', 'explain Speed Auto Care',
      'what features', 'which features', 'show features', 'list features',
      'tell me about features', 'what can you do', 'what can this app do',
      'how can you help', 'how does this work', 'about Speed Auto Care',
      'Speed Auto Care diye ki', 'ki ki feature', 'ki feature', 'feature ache',
      'kikie feature', 'ki subidha', 'system features', 'platform features',
      'app features', 'main features', 'tell me features', 'explain features',
      'about features', 'feature list',
    ];

    const isFeatureFollowUp =
      (hasWord(text, '1') || text === 'option 1' || text === 'topic 1' || text === 'features') &&
      lastTopic === 'fallback';

    if (containsPhrase(text, featurePhrases) || hasWord(text, 'features') || hasWord(text, 'feature') || isFeatureFollowUp) {
      setLastTopic('features');
      return {
        text: `Here are the core features implemented in Speed Auto Care:

• 🚗 **My Garage**: Register vehicles with detailed specs (make, model, year, license plate, mileage, fuel, transmission, color, engine CC) saved directly to your MongoDB account.
• 🔧 **Connected Service Requests**: Book service with required problem descriptions (e.g. "Brake noise when slowing down, AC not cooling") and choose specific service categories.
• 📍 **Live 6-Stage Tracking**: Real-time service progress monitor:
  *Requested → Accepted → Inspection → In Progress → Ready for Pickup → Completed* with technician notes and timestamps.
• 💬 **Service Support**: Direct 2-way chat with Speed Auto Care Workshop technicians with per-customer threaded inboxes.
• 📋 **Workshop Queue (Technician)**: Technicians review incoming jobs, update progress stages, and finalize invoices.
• 🛡️ **Admin Control Room**: System admins monitor real-time user metrics, fleet vehicles, and manage accounts with protected deletion.`,
        action: { label: '🚗 Explore Dashboard', path: '/' },
      };
    }

    // ── 2. BOOKING / SERVICE REQUEST (Checked before greetings) ──
    const bookingPhrases = [
      'booking', 'book service', 'book a service', 'service booking',
      'i booking', 'booking a car', 'book a car', 'book my car',
      'want to book', 'need service', 'i need service', 'request service',
      'service request', 'schedule service', 'appointment', 'book appointment',
      'service korte', 'service korbo', 'booking korte', 'gari service',
      'ami service', 'আমার গাড়ি', 'সার্ভিস', 'সার্ভিস বুক',
      'book maintenance', 'schedule appointment', 'book an appointment',
    ];

    const isBookingFollowUp =
      (hasWord(text, '2') || text === 'option 2' || text === 'topic 2' || text === 'booking') &&
      lastTopic === 'fallback';

    if (containsPhrase(text, bookingPhrases) || isBookingFollowUp) {
      setLastTopic('booking');
      if (!isAuthenticated) {
        return {
          text: `To book a service, please sign in to your Speed Auto Care account first:

1. Click **Sign In** on the top right.
2. Sign in as a **Vehicle Owner** (or create a new account).
3. Once logged in, you can register your vehicle and submit your service request with problem details directly to Speed Auto Care Workshop.`,
          action: { label: '🔑 Sign In to Book Service', path: '/auth' },
        };
      }
      return {
        text: `Here is how to book a service with Speed Auto Care Workshop:

1. Go to your **Dashboard**.
2. If you don't have a vehicle yet, click **"Add Vehicle"** and choose **"Save & Request Service"**.
3. If your vehicle is already saved, click **"Book Service"** (or **"Request Service"** directly on your vehicle card).
4. Enter the problem description (e.g., "Brake noise and AC not cooling").
5. Choose your service category and preferred date, then submit.

Your request reaches the technician's queue immediately!`,
        action: { label: '📅 Go to Dashboard & Book', path: '/' },
      };
    }

    // ── 3. TRACKING / SERVICE STATUS ──
    const trackingPhrases = [
      'track my service', 'track service', 'where is my service',
      'service status', 'live tracking', 'track my car', 'track car',
      'show my booking', 'my appointment', 'service progress',
      'where is my car', 'service now', 'check status', 'order status',
      'kothay ache', 'status dekhao', 'service er obostha', 'tracking',
      'how is my repair', 'repair status', 'progress of my car',
    ];

    const isTrackingFollowUp =
      (hasWord(text, '3') || text === 'option 3' || text === 'topic 3' || text === 'tracking') &&
      lastTopic === 'fallback';

    if (containsPhrase(text, trackingPhrases) || (hasWord(text, 'track') && containsPhrase(text, ['service', 'car', 'status', 'order', 'progress'])) || isTrackingFollowUp) {
      setLastTopic('tracking');
      if (!isAuthenticated) {
        return {
          text: 'Please sign in to view your vehicle repair tracking and active work orders.',
          action: { label: '🔑 Sign In', path: '/auth' },
        };
      }
      return {
        text: `You can view live service tracking directly on your **Owner Dashboard**:

• Active work orders appear in the **Live Tracking** panel right at the top.
• It tracks 6 sequential stages:
  **Requested → Accepted → Inspection → In Progress → Ready for Pickup → Completed**
• You will see technician notes, diagnosis details, and the latest timestamp.
• The dashboard automatically refreshes every few seconds to reflect workshop updates!`,
        action: { label: '📍 View Live Tracking', path: '/' },
      };
    }

    // ── 4. SUPPORT / TECHNICIAN MESSAGING ──
    const supportPhrases = [
      'message workshop', 'chat with technician', 'talk to technician',
      'speak to workshop', 'contact workshop', 'contact technician',
      'workshop chat', 'portal chat', 'support chat', 'human support',
      'message technician', 'talk to human', 'central workshop chat',
    ];
    if (containsPhrase(text, supportPhrases)) {
      setLastTopic('support');
      return {
        text: `You can communicate directly with Speed Auto Care Workshop technicians through the **Service Support** portal:

• Open **Messages** from the top navigation.
• Chat in real time with our certified technicians regarding your inspection, repair costs, or updates.
• All messages are saved securely under your customer account thread.`,
        action: { label: '💬 Open Support Chat', path: '/messages' },
      };
    }

    // ── 5. MAINTENANCE TOPICS ──
    // Engine Oil
    if (containsPhrase(text, ['engine oil', 'oil change', 'change engine oil', 'oil service', 'mobil change', 'oil filter', 'when should i change oil'])) {
      setLastTopic('maintenance');
      return {
        text: `**Engine Oil Maintenance Guide**:

• **Interval**: Generally every 5,000 to 10,000 km (or every 6 to 12 months).
• **Synthetic vs Conventional**: Full synthetic oils typically last 8,000–10,000 km, while conventional mineral oils should be replaced every 5,000 km.
• **Filter**: Always replace the oil filter whenever you change the engine oil.
• *Note*: Exact intervals and viscosity (e.g. 0W-20, 5W-30) depend on your vehicle's manufacturer specifications.`,
        action: { label: '🔧 Book Oil Service', path: '/' },
      };
    }

    // Brakes
    if (hasAnyWord(text, ['brake', 'brakes', 'braking']) || containsPhrase(text, ['brake pad', 'brake noise', 'brake sound', 'brake squeak', 'brake fluid'])) {
      setLastTopic('maintenance');
      return {
        text: `**Brake System Maintenance Guide**:

• **Lifespan**: Brake pads usually last 30,000 to 70,000 km depending on driving habits and city traffic.
• **Warning Signs**: Squeaking or metallic grinding sounds, soft brake pedal, vibration under braking, or pulling to one side.
• **Brake Fluid**: Recommended flush every 2 years or 40,000 km.
• *Note*: Never delay brake repairs. Have your brake pads and rotors inspected at the first sign of noise.`,
        action: { label: '🔧 Book Brake Check', path: '/' },
      };
    }

    // Battery
    if (hasWord(text, 'battery') || containsPhrase(text, ['car battery', 'battery dead', 'battery problem', 'battery issue', 'battery low', 'battery replacement'])) {
      setLastTopic('maintenance');
      return {
        text: `**Car Battery Maintenance Guide**:

• **Lifespan**: Modern automotive 12V batteries typically last 3 to 5 years.
• **Symptoms of Failure**: Slow or sluggish engine cranking upon startup, dimming headlights when idling, or battery dashboard warning indicator.
• **Care**: Keep battery terminals clean from white corrosion and ensure secure bracket mounting.
• *Note*: Extreme weather (high heat or severe cold) accelerates battery degradation.`,
        action: { label: '🔧 Book Battery Check', path: '/' },
      };
    }

    // AC / Air Conditioning (Safe word match: only when 'ac' is a distinct word or explicitly mentioned)
    if (hasWord(text, 'ac') || containsPhrase(text, ['air conditioning', 'ac cooling', 'ac not cooling', 'cooling problem', 'ac problem', 'ac issue', 'ac thanda'])) {
      setLastTopic('maintenance');
      return {
        text: `**Car Air Conditioning (AC) Guide**:

• **Common Causes for Poor Cooling**: Low refrigerant (freon gas) due to small line leaks, clogged cabin air filter, dirty condenser, or failing compressor clutch.
• **Recommended Service**: Check and service the AC system annually before peak hot seasons; replace cabin air filter every 15,000–20,000 km.
• *Note*: Our workshop performs vacuum testing, refrigerant recharge, and compressor diagnostics.`,
        action: { label: '❄️ Book AC Servicing', path: '/' },
      };
    }

    // Tyres / Tires
    if (hasAnyWord(text, ['tire', 'tyre', 'tires', 'tyres']) || containsPhrase(text, ['tire pressure', 'tyre pressure', 'flat tire', 'flat tyre', 'wheel alignment'])) {
      setLastTopic('maintenance');
      return {
        text: `**Tyre Care & Pressure Guide**:

• **Pressure**: Check tyre pressure monthly when tyres are cold. Follow the PSI placard on the driver's door jamb (usually 30–35 PSI).
• **Rotation**: Rotate tyres every 8,000 to 10,000 km for balanced tread wear.
• **Tread Depth**: Replace tyres before the tread depth reaches 1.6 mm (wear indicator bar).
• *Note*: Proper tyre pressure improves fuel economy and wet-braking safety.`,
        action: { label: '🔧 Book Tyre Inspection', path: '/' },
      };
    }

    // General Maintenance
    if (containsPhrase(text, ['maintenance', 'servicing', 'periodic maintenance', 'routine check', 'tuning', 'tune up', 'general service'])) {
      setLastTopic('maintenance');
      return {
        text: `**Periodic Vehicle Maintenance**:

Routine maintenance preserves engine longevity and vehicle resale value:
• **Minor Service (Every 5,000–10,000 km)**: Engine oil, oil filter, multi-point visual inspection, fluid top-ups.
• **Major Service (Every 20,000–40,000 km)**: Air filter, spark plugs, brake fluid, coolant inspection, suspension & brake check.
• *Note*: Exact intervals vary by manufacturer (Toyota, Honda, BMW, etc.). Consult your vehicle's handbook for precise schedules.`,
        action: { label: '🔧 Schedule Service', path: '/' },
      };
    }

    // ── 6. GREETINGS (Checked only if no specific question/topic above) ──
    if (hasAnyWord(text, ['hi', 'hii', 'hello', 'hey', 'salam', 'assalamu', 'hola', 'heya', 'greetings'])) {
      setLastTopic('greeting');
      return {
        text: `Hello${user?.name ? ', ' + user.name.split(' ')[0] : ''}! 👋 How can I assist you with your vehicle today?

Feel free to ask about:
• **Speed Auto Care features** — Overview of tools and garage features
• **Booking a service** — Submitting repair requests with symptoms
• **Live tracking** — Checking your service progress
• **Maintenance questions** — Oil, brakes, battery, AC & tyres`,
        action: null,
      };
    }

    // ── 7. CASUAL & GRATITUDE ──
    if (containsPhrase(text, ['how are you', 'good morning', 'good evening', 'good afternoon', 'what s up', 'ki khobor', 'kemon acho'])) {
      setLastTopic('casual');
      return {
        text: "I'm doing well, thank you! I'm here and ready to help you manage your vehicle care on Speed Auto Care. What can I do for you?",
        action: null,
      };
    }
    if (containsPhrase(text, ['thanks', 'thank you', 'thx', 'dhonnobad', 'shukriya', 'many thanks'])) {
      setLastTopic('thanks');
      return {
        text: "You're very welcome! Let me know whenever you need assistance with your car or Speed Auto Care services.",
        action: null,
      };
    }

    // ── 8. UNKNOWN / CLARIFICATION FALLBACK ──
    setLastTopic('fallback');
    return {
      text: `I'm not completely sure about that specific question. As your Speed Auto Care Assistant, I can guide you through:

1. **Speed Auto Care features** — Overview of garage, tracking, support chat & workshop tools
2. **Booking a service** — How to submit a repair request to Speed Auto Care Workshop
3. **Live tracking** — How to monitor your 6-stage service progress
4. **Vehicle maintenance** — Advice on engine oil, brakes, tyres, battery & AC

You can type **"Speed Auto Care features"**, **"book service"**, or ask about any vehicle issue!`,
      action: null,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    const userText = query.trim();
    setQuery('');

    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: userText }]);
    setLoading(true);

    setTimeout(() => {
      const { text, action } = getResponse(userText);
      setMessages(prev => [
        ...prev,
        { id: (Date.now() + 1).toString(), sender: 'assistant', text, action },
      ]);
      setLoading(false);
    }, 400);
  };

  const renderFormattedText = (text) => {
    if (!text) return null;
    const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} style={{ color: '#FFFFFF', fontWeight: 600 }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div id="chatbot-container" className={isAuthPage ? 'auth-mode' : ''}>
      <div className="chatbot-fab-dock">
        <a
          href="https://wa.me/8801316992803"
          target="_blank"
          rel="noreferrer"
          className="global-floating-wa-btn"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp (+880 1316-992803)"
        >
          <i className="fa-brands fa-whatsapp"></i>
        </a>

        <button
          className="chatbot-toggle-btn"
          id="chatbot-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open AI Chat Support"
          title="AI Chat Support"
        >
          <span className="chatbot-toggle-icon">
            <video
              src="/videos/chat-bot-avatar.mp4"
              poster="/posters/chat-bot-avatar.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="chatbot-toggle-video"
              aria-hidden="true"
            />
          </span>
          <span className="chatbot-toggle-pulse" aria-hidden="true"></span>
        </button>
      </div>

      <div className={`chatbot-window ${isOpen ? '' : 'hidden'}`} id="chatbot-window">
        <div className="chatbot-header">
          <div className="chatbot-header-title" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <Logo size="xs" theme="dark" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', borderLeft: '0.5px solid rgba(255, 255, 255, 0.14)', paddingLeft: '10px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#FFFFFF', lineHeight: 1.1 }}>Assistant</span>
              <span style={{ fontSize: '0.68rem', color: '#22C55E', display: 'flex', alignItems: 'center', gap: '4px', lineHeight: 1 }}>
                <i className="fa-solid fa-circle" style={{ fontSize: '0.45rem', color: '#22C55E' }}></i> Live
              </span>
            </div>
          </div>
          <button className="chatbot-close-btn" onClick={() => setIsOpen(false)} aria-label="Close Chatbot">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="chatbot-body" id="chatbot-msg-body">
          {messages.map((m) => (
            <div key={m.id}>
              <div className={`chatbot-msg ${m.sender}`} style={{ whiteSpace: 'pre-line' }}>
                {renderFormattedText(m.text)}
              </div>
              {m.action && onNavigate && (
                <div style={{ textAlign: m.sender === 'assistant' ? 'left' : 'right', margin: '-4px 0 8px 0' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ fontSize: '0.78rem', padding: '6px 14px' }}
                    onClick={() => { onNavigate(m.action.path); setIsOpen(false); }}
                  >
                    {m.action.label}
                  </button>
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="chatbot-msg system" style={{ fontStyle: 'italic', color: 'var(--color-muted)' }}>
              <i className="fa-solid fa-spinner fa-spin"></i> Typing...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chatbot-input-area" onSubmit={handleSubmit}>
          <input
            type="text"
            id="chatbot-query-input"
            className="form-control"
            placeholder="Ask about your car or Speed Auto Care..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
            autoComplete="off"
            required
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }} disabled={loading}>
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chatbot;
