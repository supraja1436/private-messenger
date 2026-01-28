# Authentication Guidelines for LinkShortURL Project

This document outlines the authentication standards and practices for the LinkShortURL project. All authentication-related functionality must adhere to these guidelines to ensure consistency and security.

## General Authentication Rules

1. **Clerk as the Sole Authentication Provider**:

   - All authentication in this application must be handled exclusively by Clerk.
   - No other authentication methods or libraries should be used.

2. **Protected Routes**:

   - The `/dashboard` page is a protected route.
   - Users must be logged in to access the `/dashboard` page.
   - Implement middleware or route guards to enforce this restriction.

3. **Redirection Rules**:

   - If a logged-in user attempts to access the home page (`/`), they should be redirected to the `/dashboard` page.

4. **Sign-In and Sign-Up Modals**:
   - The sign-in and sign-up flows provided by Clerk must always launch as modals.
   - Ensure the modals are styled consistently with the application's design.

## Implementation Notes

- Use Clerk's SDK to manage authentication and user sessions.
- Ensure proper error handling for authentication-related operations.
- Test all authentication flows thoroughly to ensure a seamless user experience.

By following these guidelines, the authentication system will remain secure, user-friendly, and aligned with the project's standards.
