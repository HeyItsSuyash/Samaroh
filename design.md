# Samaroh - Mobile App Interface Design

## Overview
Samaroh is an event hall discovery platform for Indian weddings and cultural events. The app enables users to browse, filter, and contact event venues based on their specific needs.

## Screen List

### 1. Home Screen
The entry point of the app where users select their city and explore featured halls.

**Content & Functionality:**
- City selector dropdown (default: "Select City")
- Featured halls section (3-4 top-rated halls for the selected city)
- Each featured hall displays: name, price range, capacity, location
- Tap on featured hall → navigates to Detail screen
- "View All" or "Browse Halls" button → navigates to Listing screen

### 2. Listing Screen
Displays all halls for the selected city with filtering capabilities.

**Content & Functionality:**
- Filter bar at the top with expandable/collapsible filters
- Filter categories:
  - Budget Range (slider: ₹10K - ₹50L)
  - Capacity (slider: 50 - 5000 guests)
  - Event Type (checkboxes: Wedding, Haldi, Mehendi, Reception, Satsang)
  - Amenities (checkboxes: Parking, AC, Rooms, Kitchen, Outdoor Space)
- Hall list below filters (FlatList for performance)
- Each hall card shows: name, price range, capacity, location, amenities icons
- Tap on hall card → navigates to Detail screen
- "Clear Filters" button to reset all selections

### 3. Detail Screen
Full information view for a selected hall.

**Content & Functionality:**
- Hall name and location at the top
- Image carousel/gallery (if available)
- Description text
- Key details: price range, capacity, event types supported
- Amenities list with icons/checkmarks
- Tags: traditional setup, mandap availability, outdoor space, etc.
- Contact section with two action buttons:
  - "Call" button → initiates phone call
  - "WhatsApp" button → opens WhatsApp chat
- Back button to return to Listing screen

## Primary Content and Functionality

### Home Screen Flow
1. User opens app → Home screen
2. User selects city from dropdown
3. Featured halls load for that city
4. User can tap a featured hall to see details OR tap "Browse All" to see full listing

### Listing Screen Flow
1. User arrives from Home or Detail screen
2. Filters are initially empty (showing all halls for city)
3. User adjusts filters (budget, capacity, event type, amenities)
4. Hall list updates dynamically
5. User taps a hall → Detail screen

### Detail Screen Flow
1. User sees complete hall information
2. User can call or message via WhatsApp
3. User can go back to Listing screen

## Key User Flows

**Flow 1: Discover Hall for Wedding**
- Home → Select City (Mumbai) → Featured halls appear → Tap "Browse All" → Listing screen → Filter: Wedding, Budget ₹20L-₹40L, Capacity 300-500 → Results update → Tap hall → Detail screen → Call venue

**Flow 2: Quick Contact**
- Home → Select City → Featured hall → Detail screen → Call/WhatsApp → Back to Home

**Flow 3: Compare Multiple Halls**
- Home → Select City → Browse All → Listing → Adjust filters → View multiple halls → Tap each to see details → Compare and contact

## Color Choices

**Brand Colors for Samaroh:**
- **Primary (Accent):** #D4A574 (Warm Gold - represents Indian wedding elegance)
- **Secondary:** #8B4513 (Saddle Brown - represents tradition and stability)
- **Background:** #FFFFFF (White - clean, minimal)
- **Surface:** #F5F1E8 (Cream - warm, inviting)
- **Text Primary:** #2C2C2C (Dark Gray - high contrast, readable)
- **Text Secondary:** #666666 (Medium Gray - muted text)
- **Success:** #27AE60 (Green - for positive actions)
- **Border:** #E0D5C7 (Light Tan - subtle dividers)

**Rationale:** The color palette reflects Indian wedding aesthetics with warm golds and browns, while maintaining a modern, minimal interface.

## Layout Specifications

### Mobile Portrait (9:16) Orientation
- All screens designed for portrait mode
- One-handed usage prioritized
- Touch targets minimum 44pt × 44pt
- Safe area respected for notch/home indicator

### Key Layout Principles
- Header at top (city selector, title)
- Content in middle (scrollable if needed)
- Action buttons at bottom or inline
- Consistent padding: 16pt margins, 12pt gutters
- Maximum content width: full screen width minus 32pt (16pt margins on each side)
