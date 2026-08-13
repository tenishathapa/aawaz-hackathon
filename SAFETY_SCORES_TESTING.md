# Testing Guide - Destination Safety Scores

## How to Test the Feature

### 1. Prerequisites
- Make sure you have seed data with complaints that have location data
- Complaints should have `locationLabel`, `locationLat`, and `locationLng` filled in
- Multiple locations with varying complaint counts

### 2. Access the Page
1. Log in as a TOURIST user
2. Navigate to `/safety-scores` or click "Safety Scores" in the navigation menu
3. You should see:
   - Search bar with filter button
   - Statistics cards (total locations, safe/moderate/risky counts)
   - Interactive heatmap
   - Grid of location cards

### 3. Test Search Functionality
- Type a location name in the search box
- Partial matches should filter the results (e.g., type "Kat" → finds "Kathmandu")
- Case-insensitive (e.g., "kathmandu" = "Kathmandu")
- Results update as you type

### 4. Test Filters
Click the filter button (funnel icon) to open the filter panel:

**Rating Filter:**
- Drag sliders to filter by safety rating (1-5 stars)
- Min: 1, Max: 5 (default)
- Changes should reflect immediately in results

**Category Filter:**
- Select multiple complaint categories
- Checkboxes toggle on/off
- Results filter to show only locations with selected categories

**Minimum Complaints:**
- Slider from 0-50
- Only shows locations with at least that many complaints
- Useful to focus on heavily-affected areas

**Date Range:**
- Pick start and end dates
- Filters complaints to show only within that range
- Updates safety scores based on filtered complaints

**Apply/Reset:**
- "Apply Filters" button updates results
- "Reset" button clears all filters

### 5. Test Heatmap
- Heatmap should display with color gradient:
  - 🟢 Green areas = Safe (high rating)
  - 🟡 Yellow areas = Moderate (medium rating)
  - 🔴 Red areas = Risky (low rating)
- Hover over locations to see popup with name, rating, complaint count
- Click on a location marker to open detail modal
- Scroll to zoom, drag to pan
- Map bounds should auto-fit to show all locations

### 6. Test Location Cards
- Cards should be in a responsive grid
- Each card shows:
  - Location name
  - Coordinates
  - Star rating (visual stars + number)
  - Risk level badge (Safe/Moderate/Risky)
  - Total complaints count
  - Recent complaints (last 30 days)
  - Top 3 complaint categories with counts
  - "View Details & Complaints" button

- Hover effects: Cards should have subtle shadow increase
- Click "View Details & Complaints" → Opens detail modal

### 7. Test Location Detail Modal
- Modal opens when clicking a location card or heatmap marker
- Shows:
  - Location name and rating prominently
  - Risk level badge (colored)
  - Statistics (average priority, top issue)
  - List of recent complaints with:
    - Title
    - Reference number
    - Description (truncated to 2 lines)
    - Priority badge (colored: red=urgent, orange=high, yellow=normal, green=low)
    - Category badge
    - Status badge
    - Time posted (relative: "2 hours ago")

**Test Pagination:**
- If location has >5 complaints, show pagination controls
- Click "Next" to load more complaints
- Click "Previous" to go back
- Buttons should disable appropriately (Previous disabled on page 1, Next disabled on last page)
- Shows "X - Y of Z" indicator

### 8. Test Navigation
- Check that new "Safety Scores" link appears in tourist navigation
- Navigation links should be highlighted when on that page
- Mobile: Navigation should scroll horizontally if needed

### 9. Test Error States
- **No locations:** If no complaints exist with location data, show "No locations found" message
- **Filtered to empty:** If filters result in no matches, show appropriate message
- **No complaints for location:** If modal opens for location with no complaints, show "No complaints found"
- **Loading state:** Brief loading spinner while data is being fetched

### 10. Test Responsive Design
Test on different screen sizes:
- **Desktop (1200px+):**
  - Navigation horizontal
  - Location grid: 3 columns
  - Heatmap at full width
  
- **Tablet (768px-1200px):**
  - Navigation horizontal
  - Location grid: 2 columns
  - Heatmap at full width
  
- **Mobile (< 768px):**
  - Navigation horizontal scrollable
  - Location grid: 1 column
  - Heatmap takes full width

### 11. Test Performance
- Loading safety scores should be reasonably fast (< 2 seconds)
- Filtering should be responsive (instant)
- Modal pagination should load smoothly
- Heatmap should render without lag

### 12. Test with Real Data
Create test data:

```sql
-- Example: Insert test complaints with location data
INSERT INTO "Complaint" (
  id, "referenceNo", title, description, category, status, priority,
  "incidentDate", "locationLat", "locationLng", "locationLabel",
  "touristId", "createdAt", "updatedAt"
) VALUES
  (gen_random_uuid(), 'TEST-001', 'Taxi Overcharge', 'Driver charged 5x fare', 
   'OVERCHARGING', 'RESOLVED', 'HIGH',
   NOW() - INTERVAL '5 days', 27.7172, 85.3240, 'Kathmandu',
   'tourist-user-id', NOW(), NOW()),
  (gen_random_uuid(), 'TEST-002', 'Hotel Issue', 'Room not as described',
   'HOTEL_ISSUE', 'SUBMITTED', 'NORMAL',
   NOW() - INTERVAL '2 days', 27.7172, 85.3240, 'Kathmandu',
   'tourist-user-id', NOW(), NOW()),
  (gen_random_uuid(), 'TEST-003', 'Safe Trek', 'Great experience in Pokhara',
   'TREKKING_SAFETY', 'RESOLVED', 'LOW',
   NOW() - INTERVAL '10 days', 28.2096, 83.9856, 'Pokhara',
   'tourist-user-id', NOW(), NOW());
```

### 13. Expected Safety Scores
- **Kathmandu** (2 complaints):
  - Rating should be moderate (3-4 stars)
  - Risk: Moderate
  - Shows both complaints
  - Top categories: OVERCHARGING, HOTEL_ISSUE

- **Pokhara** (1 complaint):
  - Rating should be high (4-5 stars)
  - Risk: Safe
  - Shows the one complaint
  - Top category: TREKKING_SAFETY

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| No locations showing | No complaints with location data | Seed database with location data |
| Heatmap not visible | Leaflet CSS not loaded | Check `layout.tsx` imports |
| Filters not working | Wrong parameter names | Verify FormData keys match schema |
| Modal won't open | Event handler not connected | Check `onLocationClick` prop |
| Pagination broken | Wrong page calculation | Verify `(page-1)*limit` math |
| Styles look wrong | Tailwind classes not compiled | Run build command |
| Map shows wrong area | Default coordinates hardcoded to Nepal | Check center coordinates in `safety-heatmap.tsx` |

## Performance Benchmarks

Target performance:
- Load initial page: < 2 seconds
- Apply filter: < 1 second
- Open modal: < 500ms
- Pagination: < 300ms

## Accessibility Testing

- Tab through all interactive elements
- Use screen reader to verify labels
- Test keyboard navigation (Enter, Escape, Space)
- Check color contrast ratios (WCAG AA)
- Test with keyboard only (no mouse)

## Browser Compatibility

Test on:
- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile Safari
- Chrome Mobile

## Success Criteria

✅ All locations display with correct safety ratings
✅ Heatmap renders and is interactive
✅ Filters work independently and in combination
✅ Search finds locations accurately
✅ Detail modal shows all complaint information
✅ Pagination works correctly
✅ Page is responsive on all screen sizes
✅ No console errors
✅ Loading states show appropriately
✅ Error states display helpful messages
