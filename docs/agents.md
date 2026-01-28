### Important Notice

Before generating any code, it is incredibly important to always read the relevant individual instructions files within the `/docs` directory. These files contain critical information and guidelines that must be followed to ensure proper implementation.

# Agent Instructions for LinkShortURL Project

This document outlines the coding standards and guidelines for LLM agents working on the LinkShortURL project. Adhering to these standards ensures consistency, maintainability, and quality across the codebase.

## General Guidelines

1. **Code Consistency**: Follow the existing code style and structure. Use the same conventions for naming, indentation, and formatting.
2. **TypeScript First**: Always use TypeScript for new files and features. Ensure type safety by defining appropriate types and interfaces.
3. **Modular Design**: Break down functionality into reusable and modular components. Avoid duplicating code.
4. **Documentation**: Add comments and documentation where necessary, especially for complex logic or public APIs.
5. **Error Handling**: Implement robust error handling for all asynchronous operations and user inputs.
6. **Testing**: Write unit tests for all new features and ensure existing tests pass.

## Project-Specific Standards

### File Structure

- Place all components in the `app/` directory.
- Database-related logic should reside in the `db/` directory.
- Utility functions should be added to `lib/utils.ts`.
- Public assets (e.g., images, styles) should be stored in the `public/` directory.
- Configuration files should remain in the root directory.

### Naming Conventions

- Use `camelCase` for variables and functions.
- Use `PascalCase` for React components and TypeScript interfaces.
- Use `kebab-case` for file and folder names.

### React Components

- Use functional components with hooks.
- Keep components small and focused on a single responsibility.
- Place global styles in `app/globals.css`.
- Use `layout.tsx` for shared layouts.

### API and Database

- Define all database schemas in `db/schema.ts`.
- Use `db/index.ts` for database connection logic.
- Follow RESTful principles for API design.

### Dependencies

- Use `npm` for dependency management.
- Keep dependencies up-to-date and remove unused ones.
- Avoid adding unnecessary dependencies.

## Workflow

1. **Branching**: Create a new branch for each feature or bug fix.
2. **Commits**: Write clear and concise commit messages. Use the present tense (e.g., "Add feature X").
3. **Pull Requests**: Ensure all code is reviewed before merging. Include a description of changes and testing steps.
4. **Linting**: Run the linter before committing code. Fix all linting errors.
5. **Build and Test**: Ensure the project builds successfully and all tests pass before submitting a pull request.

## Tools and Extensions

- **ESLint**: For linting and enforcing code style.
- **Prettier**: For code formatting.
- **Jest**: For unit testing.
- **Next.js**: For building the application.

## Communication

- Document all major changes in the `README.md` file.
- Use comments to explain non-obvious code.
- Keep the `docs/` directory updated with relevant instructions and guidelines.

## Authentication

- [Authentication Guidelines](docs/authentication.md): Details the authentication standards, including the use of Clerk for all auth-related functionality.
- [UI Guidelines](docs/ui-guidelines.md): Details the standards for using ShadCN UI components across the application.

By following these instructions, agents can contribute effectively to the LinkShortURL project while maintaining high standards of quality and consistency.
