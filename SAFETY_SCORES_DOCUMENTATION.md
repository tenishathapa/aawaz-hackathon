# Destination Safety Scores Feature

## Overview
The **Destination Safety Scores** feature enables travelers to view safety ratings for different locations based on aggregate complaint data. This helps tourists make informed decisions about which areas to visit and which to avoid.

## Key Features

### 1. **Safety Rating System (1-5 Stars)**
- Aggregates complaints by location
- Calculates safety rating based on:
  - Total number of complaints in a location
  - Severity/priority of complaints (URGENT, HIGH, NORMAL, LOW)
  - Recent complaint activity (last 30 days weighted higher)
- **Rating Interpretation:**
  - 4-5 stars: ✅ **Safe** (Green) - Low risk areas
  - 3-4 stars: ⚠️ **Moderate** (Yellow) - Medium risk areas
  - 1-3 stars: 🔴 **Risky** (Red) - High risk areas

### 2. **Interactive Heatmap**
- Visual representation of safety levels across locations
- Color-coded intensity:
  - 🟢 **Green**: Safe areas
  - 🟡 **Yellow**: Moderate risk
  - 🔴 **Red**: High risk
- Clickable markers showing precise ratings
- Zoom and navigate to specific areas

### 3. **Location Search**
- Search by location name, city, or area
- Real-time filtering as you type
- Suggestions based on complaint history

### 4. **Advanced Filters**
- **Rating Filter**: Search for locations within specific safety rating ranges (1-5 stars)
- **Category Filter**: Filter by complaint type:
  - Taxi Fraud
  - Hotel Issues
  - Trekking Safety
  - Overcharging
  - Harassment
  - Theft
  - Other
- **Date Range**: View complaints from specific time periods
- **Minimum Complaints**: Only show locations with a minimum number of complaints

### 5. **Location Detail View**
- Modal showing detailed information for each location:
  - Full safety breakdown
  - Statistics (average priority, top issues)
  - Recent complaints with full details:
    - Complaint title and reference number
    - Description and category
    - Priority level
    - Status (Submitted, Under Review, Resolved, etc.)
    - Time posted
  - Pagination through complaints
  - Direct links to view full complaint details

## Page Structure

### URL
```
/safety-scores
```

### Components

#### 1. **SafetySearchBar** (`components/safety-scores/safety-search-bar.tsx`)
- Location search input
- Filter toggle button
- Collapsible filter panel with all options

#### 2. **SafetyHeatmap** (`components/safety-scores/safety-heatmap.tsx`)
- Leaflet-based map visualization
- Heat layer showing intensity
- Interactive markers for each location
- Zoom controls

#### 3. **LocationCard** (`components/safety-scores/location-card.tsx`)
- Grid card displaying location information:
  - Location name and coordinates
  - Star rating and risk level badge
  - Recent complaint count
  - Top complaint categories
  - "View Details" button

#### 4. **LocationDetailModal** (`components/safety-scores/location-detail-modal.tsx`)
- Modal dialog with complaint details
- Complaint list with pagination
- Statistics summary

#### 5. **SafetyScoresPageContent** (`components/safety-scores/safety-scores-page-content.tsx`)
- Main page logic
- State management
- Orchestrates all components

## Server-Side Functions

### `getSafetyScoresForAllLocations(filters)`
**Location**: `server/complaints.ts`

Aggregates complaint data and calculates safety scores for all locations.

**Parameters:**
```typescript
{
  category?: ComplaintCategory[],   // Filter by complaint type
  startDate?: Date,                  // Filter by date range
  endDate?: Date,
  minComplaints?: number             // Minimum complaints to include
}
```

**Returns:**
```typescript
LocationSafetyScore[] {
  location: string,                  // Location name
  lat: number,                       // Latitude
  lng: number,                       // Longitude
  safetyRating: number,              // 1-5 stars
  totalComplaints: number,
  recentComplaints: number,          // Last 30 days
  categories: Record<ComplaintCategory, number>,
  riskLevel: "safe" | "moderate" | "risky",
  avgPriority: Priority
}
```

### `getComplaintsByLocation(location, filters, page, limit)`
**Location**: `server/complaints.ts`

Retrieves specific complaints for a location with pagination.

**Parameters:**
```typescript
{
  location: string,                  // Location name
  filters?: {
    category?: ComplaintCategory[],
    status?: ComplaintStatus[]
  },
  page?: number,                     // Default: 1
  limit?: number                     // Default: 10
}
```

## Server Actions

### `getSafetyScores(formData)`
**Location**: `actions/safety-scores.actions.ts`

Server action that processes filter form data and returns matching locations.

### `getLocationDetails(formData)`
**Location**: `actions/safety-scores.actions.ts`

Server action that fetches detailed complaints for a specific location.

## Safety Rating Calculation Algorithm

The safety rating is calculated using the following logic:

```
1. Calculate base complaint impact:
   complaintScore = (totalComplaints / maxComplaints) * 4
   
2. Calculate priority impact:
   priorityImpact = avgPriority * 0.15
   
3. Final rating:
   rating = 5 - complaintScore - priorityImpact
   rating = clamp(rating, 1, 5)
   rating = round(rating to 1 decimal place)
```

**Weights:**
- URGENT priority: 4 points
- HIGH priority: 3 points
- NORMAL priority: 2 points
- LOW priority: 1 point

## Usage Example

```typescript
import { SafetyScoresPageContent } from "@/components/safety-scores/safety-scores-page-content"

// Page component
export default function SafetyScoresPage() {
  return <SafetyScoresPageContent />
}
```

## Navigation

The Safety Scores page is accessible through:
1. **Tourist Navigation Menu** - "Safety Scores" link in the main navigation
2. **Direct URL**: `/safety-scores`

The feature is integrated into the tourist layout with a navigation bar linking to:
- My Complaints
- File Complaint
- **Safety Scores** ← New!
- Notifications

## Data Flow

```
User interacts with page
        ↓
SafetySearchBar receives input
        ↓
handleFilterChange → loadSafetyScores()
        ↓
getSafetyScores() server action
        ↓
server/complaints.ts → getSafetyScoresForAllLocations()
        ↓
Query database, aggregate, calculate ratings
        ↓
Return LocationSafetyScore[]
        ↓
Display on heatmap and location cards grid
        ↓
User clicks location → LocationDetailModal opens
        ↓
getLocationDetails() server action
        ↓
getComplaintsByLocation() → Fetch complaints
        ↓
Display in modal with pagination
```

## UI/UX Features

### Responsive Design
- Desktop: Grid layout (3 columns) for location cards
- Tablet: 2 columns
- Mobile: 1 column, horizontal scroll for navigation

### Real-time Updates
- Search filters apply immediately
- Interactive map updates on location selection
- Pagination in detail modal

### Visual Feedback
- Loading states (spinner)
- Empty states when no locations match
- Toast notifications for errors
- Status badges for risk levels

### Accessibility
- Semantic HTML
- ARIA labels
- Keyboard navigation support
- Touch-friendly buttons and controls

## Testing Recommendations

1. **Filter Tests:**
   - Test with different rating ranges
   - Test category combinations
   - Test date range filtering

2. **Map Tests:**
   - Verify heatmap colors match risk levels
   - Test zoom and pan functionality
   - Test marker click functionality

3. **Search Tests:**
   - Test partial location name matching
   - Test with special characters
   - Test case-insensitive search

4. **Modal Tests:**
   - Test pagination through complaints
   - Test with locations having no complaints
   - Test with many complaints (pagination)

## Future Enhancements

1. **Sorting Options**: Sort locations by rating, complaints, recent activity
2. **Custom Alerts**: Allow users to set safety alerts for specific locations
3. **Favorites**: Save favorite/frequently visited locations
4. **Comparison**: Compare safety ratings between multiple locations
5. **Analytics**: Show trends over time
6. **Export**: Export safety data as PDF/CSV
7. **Integration**: Show real-time police/tourism authority updates
8. **Recommendations**: AI-powered safe route suggestions

## Files Created/Modified

### Created Files:
- `actions/safety-scores.actions.ts` - Server actions
- `app/(tourist)/safety-scores/page.tsx` - Main page
- `components/safety-scores/safety-search-bar.tsx` - Search component
- `components/safety-scores/location-card.tsx` - Location display card
- `components/safety-scores/safety-heatmap.tsx` - Map visualization
- `components/safety-scores/location-detail-modal.tsx` - Detail view
- `components/safety-scores/safety-scores-page-content.tsx` - Page content logic
- `components/layout/tourist-navigation.tsx` - Navigation menu

### Modified Files:
- `server/complaints.ts` - Added `getSafetyScoresForAllLocations()`, `getComplaintsByLocation()`
- `app/(tourist)/layout.tsx` - Added `TouristNavigation` component

## Troubleshooting

### No locations appearing
- Check if there are complaints with location data in the database
- Verify database connection
- Check browser console for errors

### Heatmap not displaying
- Ensure Leaflet CSS is loaded (`leaflet/dist/leaflet.css`)
- Check if map container has proper height
- Verify OpenStreetMap is accessible

### Filters not working
- Ensure form data is being sent correctly
- Check server logs for validation errors
- Verify ComplaintCategory enum values match database

## Performance Considerations

- Location aggregation is done server-side to avoid large data transfers
- Pagination limits complaint fetching to improve modal load times
- Heatmap uses clustering for better performance with many locations
- Consider adding database indexes on `locationLabel`, `category`, `createdAt`
