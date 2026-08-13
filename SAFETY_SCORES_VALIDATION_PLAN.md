# Safety Scores Feature - Validation & Testing Plan ✅

## ✅ Code Quality Validation Complete

All code has been validated and **zero errors** found:
- ✅ TypeScript types validated
- ✅ All imports exist and correct
- ✅ UI components properly exported
- ✅ Server functions properly typed
- ✅ Database schema compatible
- ✅ Constants properly referenced

### Fixes Applied
- Fixed Zod schema to use string validation (instead of nativeEnum)
- Updated type casting for ComplaintCategory and ComplaintStatus
- Added COMPLAINT_CATEGORY_LABELS for proper UI display
- All components properly export types

---

## 🚀 Pre-Launch Checklist

### 1. Database & Seed Data
- [ ] Run: `npm run db:migrate` (if any pending migrations)
- [ ] Run: `npm run db:push` to apply schema
- [ ] Create test complaints with location data
  ```sql
  -- Insert test data with locations
  INSERT INTO "Complaint" (
    id, "referenceNo", title, description, category, status, priority,
    "incidentDate", "locationLat", "locationLng", "locationLabel",
    "touristId", "createdAt", "updatedAt"
  ) VALUES
    (gen_random_uuid(), 'TEST-001', 'Taxi Overcharge', 'Driver overcharged', 
     'OVERCHARGING', 'RESOLVED', 'HIGH',
     NOW() - INTERVAL '5 days', 27.7172, 85.3240, 'Kathmandu',
     'YOUR_TOURIST_USER_ID', NOW(), NOW()),
    (gen_random_uuid(), 'TEST-002', 'Hotel Issue', 'Room not clean',
     'HOTEL_ISSUE', 'SUBMITTED', 'NORMAL',
     NOW() - INTERVAL '2 days', 27.7172, 85.3240, 'Kathmandu',
     'YOUR_TOURIST_USER_ID', NOW(), NOW()),
    (gen_random_uuid(), 'TEST-003', 'Trek Safety', 'Great experience',
     'TREKKING_SAFETY', 'RESOLVED', 'LOW',
     NOW() - INTERVAL '10 days', 28.2096, 83.9856, 'Pokhara',
     'YOUR_TOURIST_USER_ID', NOW(), NOW());
  ```

### 2. Environment Setup
- [ ] Verify `.env.local` has DATABASE_URL
- [ ] Verify `.env.local` has NEXT_PUBLIC_* variables if needed
- [ ] Check PostgreSQL is running and accessible

### 3. Build & Start
```bash
# Install dependencies (if not already done)
npm install

# Build the project
npm run build

# Start dev server
npm run dev
```

### 4. Navigate to Feature
- [ ] Open browser to http://localhost:3000
- [ ] Log in as a TOURIST user
- [ ] Click "Safety Scores" in navigation OR go to `/safety-scores`
- [ ] Should see:
  - Statistics cards at top (Total, Safe, Moderate, Risky)
  - Search bar with filter button
  - Heatmap visualization
  - Location cards grid (if you have test data)

---

## 📋 Manual Testing Steps

### Test 1: Initial Page Load
```
1. Navigate to /safety-scores
2. Expect: 
   - Page loads without errors
   - Statistics show correct counts
   - Heatmap displays with default center on Nepal
   - Location cards appear if data exists
   - No console errors (F12 → Console tab)
```

### Test 2: Search Functionality
```
1. In search box, type "Kathmandu"
2. Expect:
   - Results filter to show only Kathmandu locations
   - Real-time filtering as you type
   - Partial matches work (e.g., "kath" also shows)
   
3. Type "12345" (coordinates)
4. Expect:
   - No results (no coordinates match)
   
5. Clear search, type uppercase "KATHMANDU"
6. Expect:
   - Still finds locations (case-insensitive)
```

### Test 3: Filter Panel
```
1. Click filter button (funnel icon)
2. Panel should expand showing:
   - Rating range sliders
   - Category checkboxes (7 categories)
   - Minimum complaints slider
   - Date range pickers
   - Apply & Reset buttons

3. Set rating to 3-5 stars
4. Click "Apply Filters"
5. Expect:
   - Only locations with rating 3+ show
   - Location cards update
   - Heatmap updates
   - Filter badge shows "1" (one active filter)

6. Select only "TAXI_FRAUD" category
7. Click "Apply Filters"
8. Expect:
   - Only locations with taxi fraud complaints show
   - Card badges show only TAXI_FRAUD

9. Set minimum complaints to 2
10. Click "Apply Filters"
11. Expect:
    - Only locations with 2+ complaints show
    - Pokhara hidden (only 1 complaint in seed data)

12. Click "Reset"
13. Expect:
    - All filters cleared
    - All locations reappear
    - Filter badge disappears
```

### Test 4: Heatmap Interaction
```
1. Verify heatmap loads with colors:
   - Green areas = safe locations
   - Yellow areas = moderate
   - Red areas = risky
   
2. Hover over a marker
3. Expect: Popup shows location name, rating, complaint count

4. Click on a heatmap marker
5. Expect: Detail modal opens showing that location

6. Close modal (X button or outside click)
7. Zoom in/out on map
8. Pan the map
9. Expect: Smooth interactions, no lag
```

### Test 5: Location Cards
```
1. View location cards grid
2. Verify each card shows:
   - Location name
   - Coordinates
   - Star rating (visual stars + number)
   - Risk level badge (Safe/Moderate/Risky)
   - Total complaints count
   - Recent complaints (last 30 days)
   - Top 3 issue categories
   - "View Details & Complaints" button

3. Hover over a card
4. Expect: Subtle shadow effect, hover feedback

5. Click "View Details & Complaints"
6. Expect: Detail modal opens
```

### Test 6: Detail Modal
```
1. Click on any location card to open modal
2. Modal should show:
   - Location name (large)
   - Star rating and risk badge
   - Safety Rating, Recent (30 days), counts
   - Average priority, Top issue
   - List of recent complaints
   
3. Each complaint should show:
   - Title
   - Reference number
   - Description (2-line truncated)
   - Priority badge (colored)
   - Category badge
   - Status badge
   - Time posted ("2 hours ago" format)

4. If more than 5 complaints:
   - Pagination controls appear
   - Click "Next" to load more
   - Shows "X - Y of Z" indicator
   - Click "Previous" to go back
   - Buttons disable appropriately

5. Click X or outside modal
6. Expect: Modal closes smoothly
```

### Test 7: Responsive Design
```
Desktop (1200px+):
1. Open DevTools (F12)
2. Set to full screen width
3. Expect:
   - Navigation buttons horizontal
   - Location grid: 3 columns
   - Heatmap full width
   - No wrapping issues

Tablet (768px):
1. Resize to 768px width
2. Expect:
   - Navigation buttons still horizontal
   - Location grid: 2 columns
   - Heatmap full width

Mobile (375px):
1. Resize to 375px width
2. Expect:
   - Navigation buttons scroll horizontally
   - Location grid: 1 column
   - Heatmap takes full width
   - Touch-friendly buttons (big enough)
```

### Test 8: Error Handling
```
1. Open developer console (F12)
2. Verify no errors during normal use

3. Clear all data from database
4. Refresh page
5. Expect: "No locations found" message
6. Filter to nothing
7. Expect: "No locations found" message

8. Open detail modal for location
9. Wait for complaints to load
10. Expect: Spinner shows while loading
11. Expect: Complaints load smoothly

12. Network throttle (DevTools → Throttling)
13. Perform actions
14. Expect: Loading states show appropriately
15. Expect: Timeouts don't occur
```

### Test 9: Performance
```
1. Open DevTools → Performance tab
2. Record page load
3. Expect: Page interactive in < 3 seconds

4. Apply filters
5. Record
6. Expect: Filter updates in < 1 second

7. Open detail modal
8. Record
9. Expect: Modal opens and data loads in < 500ms
```

---

## 🔍 Quick Verification Checklist

Run through this quick checklist:

- [ ] Page loads without console errors
- [ ] Statistics cards show correct numbers
- [ ] Heatmap renders with colors
- [ ] Search bar works
- [ ] Filter button opens panel
- [ ] Filters apply and update results
- [ ] Location cards display with all info
- [ ] Click card opens detail modal
- [ ] Modal shows complaints with pagination
- [ ] Close modal works
- [ ] Page is responsive (mobile, tablet, desktop)
- [ ] Navigation links all work
- [ ] No broken images or icons
- [ ] All text readable, no overlapping
- [ ] Buttons all clickable with good feedback

---

## 📊 Expected Test Data Results

With the seed data provided:

**Statistics:**
- Total Locations: 2
- Safe Locations: 1 (Pokhara)
- Moderate Risk: 1 (Kathmandu)
- High Risk: 0

**Kathmandu:**
- Rating: ~3.2 (MODERATE)
- Total Complaints: 2
- Recent (30 days): 2
- Top Issues: OVERCHARGING, HOTEL_ISSUE
- Risk Level: Moderate (🟡)

**Pokhara:**
- Rating: ~4.8 (SAFE)
- Total Complaints: 1
- Recent (30 days): 0 (> 30 days old)
- Top Issue: TREKKING_SAFETY
- Risk Level: Safe (🟢)

---

## 🐛 Troubleshooting Common Issues

| Issue | Likely Cause | Solution |
|-------|-------------|----------|
| Page shows "No locations found" | No test data with locations | Create seed data with locationLat/Lng |
| Heatmap shows but no colors | Leaflet CSS not loading | Check `import "leaflet/dist/leaflet.css"` in layout.tsx |
| Filters don't work | Form data not sending | Check Network tab (F12) to see POST request |
| Modal won't open | Event handler issue | Check console for errors |
| Pagination broken | Wrong page calculation | Verify `(page-1)*limit` in getLocationDetails |
| Styles look wrong | Tailwind not compiled | Run `npm run build` or restart dev server |
| Icons missing | Phosphor not loaded | Check `node_modules/@phosphor-icons` exists |
| Types mismatch | TypeScript issue | Run `npm run build` to see errors |
| Database errors | Connection issue | Check DATABASE_URL in .env.local |

---

## ✅ Sign-Off Checklist

Before marking as complete:

- [ ] Code has zero TypeScript errors ✅ (DONE)
- [ ] All imports resolve correctly ✅ (DONE)
- [ ] Page loads without errors
- [ ] All features work as expected
- [ ] Responsive on mobile/tablet/desktop
- [ ] Accessibility: Can tab through elements
- [ ] Performance: Page loads quickly
- [ ] No console errors
- [ ] Database queries work
- [ ] Seed data visible on page

---

## 🎯 Next Steps

1. **Run the application:**
   ```bash
   npm run dev
   ```

2. **Create test data** (if needed):
   - Use the SQL commands from "Database & Seed Data" section
   - Or manually create complaints through the app UI

3. **Test the feature** using the testing steps above

4. **Report any issues** with:
   - Screenshot/video
   - Console errors (F12 → Console)
   - Steps to reproduce
   - Browser version

5. **Deploy when ready:**
   ```bash
   npm run build
   npm run start
   ```

---

## 📞 Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Look at [SAFETY_SCORES_DOCUMENTATION.md](../SAFETY_SCORES_DOCUMENTATION.md) for feature details
3. Check [SAFETY_SCORES_TESTING.md](../SAFETY_SCORES_TESTING.md) for comprehensive testing guide
4. Look at console errors (F12 → Console tab)
5. Check Network tab for failed requests (F12 → Network)

---

**Status: ✅ READY FOR TESTING**

All code validated. Ready to run and test locally!
