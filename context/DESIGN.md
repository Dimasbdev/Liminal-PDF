# Design System: Liminal PDF

## 1. Core Principles
- **Vibe**: Elegant, premium, sleek, dark-mode first.
- **Aesthetic**: Glassmorphism (subtle blurs), high-contrast accents, minimalist layouts. No clutter.

## 2. Color Palette (Tailwind Config)
- **Primary (Backgrounds)**: `#0A192F` - Use for `bg-primary`, main app background.
- **Secondary (Interactive/Buttons)**: `#2563EB` - Use for primary actions, active states.
- **Tertiary (Accent/Hover)**: `#C5A059` - Use for hover effects on dropzone, active borders, premium highlights.
- **Neutral (Text/Borders)**: `#607D8B` - Use for secondary text, subtle borders, inactive states.
- **Text Light**: `#F8FAFC` - For primary headings and body text on dark background.

## 3. Typography
- **Family**: Inter (Google Fonts)
- **Scale**:
  - `h1` (Headline): 3rem, font-bold, tracking-tight.
  - `h2` (Subheadline): 2rem, font-semibold.
  - `body`: 1rem, font-normal, text-neutral.
  - `label`: 0.875rem, font-medium, uppercase, tracking-wide.

## 4. Key UI Components
### The Signature Dropzone
- **Placement**: Absolute center of viewport for landing page.
- **Default State**: Background `transparent`, border `2px dashed #607D8B`, rounded `xl` (16px).
- **Hover/Drag State**: Border turns solid `#C5A059`, background gains subtle `#C5A059` tint with `backdrop-blur` (glass effect). Icon scales up by 105%.

### Buttons
- **Primary**: `bg-[#2563EB] text-white rounded-lg px-6 py-3 hover:shadow-[0_0_15px_rgba(37,99,235,0.5)] transition-all`.
- **Secondary/Outlined**: `border border-[#607D8B] text-[#F8FAFC] hover:border-[#C5A059] hover:text-[#C5A059] transition-all`.
