# UI & Auth Specification

## Tech Stack
- Framework: Next.js (App Router)
- Styling: Tailwind CSS
- Animations: Framer Motion
- Icons: Lucide React
- Auth: Clerk (or NextAuth)

## Visual Requirements
1. **Theme**: Use a "Modern Dark Mode" with deep grays (#0f172a) and vibrant indigo accents.
2. **Student Cards**: 
   - Add a subtle glassmorphism effect (backdrop-blur).
   - Add a hover effect: `whileHover={{ y: -5, scale: 1.02 }}`.
3. **Animations**: 
   - Use `AnimatePresence` for deleting items so they fade out smoothly.
   - Initial load should have a staggered list animation.

## Authentication Features
1. **Buttons**: Place "Login" and "Sign Up" in the top right of the Navbar.
2. **State**: If user is authenticated, show a "Sign Out" button and the user's email.
3. **Permissions**: The 'Add Student' form should be hidden unless the user is logged in.