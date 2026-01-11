# Contributing to Hex Battlegrounds

Thank you for your interest in contributing to Hex Battlegrounds! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Submitting Changes](#submitting-changes)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](https://www.contributor-covenant.org/version/2/0/code_of_conduct/). By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Description**: Clear description of the issue
- **Steps to Reproduce**: Detailed steps to reproduce the behavior
- **Expected Behavior**: What you expected to happen
- **Actual Behavior**: What actually happened
- **Environment**: Foundry VTT version, browser, OS
- **Screenshots**: If applicable
- **Console Logs**: Any error messages from the browser console

### Suggesting Features

Feature suggestions are welcome! Please:

- Check if the feature has already been suggested
- Clearly describe the feature and its use case
- Explain why it would be useful to most users
- Consider whether it fits the project's scope and goals

### Contributing Code

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test your changes thoroughly
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to your branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## Development Setup

### Prerequisites

- Node.js 16+ (for development tools)
- Foundry VTT v13+
- Git

### Setup Steps

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/hex-battlegrounds.git
   cd hex-battlegrounds
   ```

2. Link to Foundry modules directory:
   ```bash
   # Windows
   mklink /D "%LOCALAPPDATA%\FoundryVTT\Data\modules\hex-battlegrounds" "%CD%"

   # Linux/Mac
   ln -s "$(pwd)" "~/.local/share/FoundryVTT/Data/modules/hex-battlegrounds"
   ```

3. Enable the module in Foundry VTT

4. Make your changes and test in Foundry

## Project Structure

```
hex-battlegrounds/
├── scripts/
│   ├── main.js              # Module initialization
│   ├── api.js               # Public API
│   ├── generators/          # Terrain generation algorithms
│   ├── terrain/             # Terrain type definitions
│   ├── elevation/           # Elevation system
│   ├── features/            # Special terrain features
│   ├── foundry/             # Foundry VTT integration
│   ├── ui/                  # User interface components
│   └── utils/               # Utility functions
├── styles/                  # CSS stylesheets
├── lang/                    # Localization files
├── templates/               # Handlebars templates
└── assets/                  # Images and other assets
```

## Coding Standards

### JavaScript

- Use ES6+ features
- Follow consistent naming conventions:
  - Classes: `PascalCase`
  - Functions/variables: `camelCase`
  - Constants: `UPPER_SNAKE_CASE`
- Add JSDoc comments for all public functions
- Keep functions focused and under 50 lines when possible
- Use meaningful variable names

### Example

```javascript
/**
 * Generate terrain using noise algorithm
 * @param {Object} config - Generation configuration
 * @param {number} config.width - Map width in hexes
 * @param {number} config.height - Map height in hexes
 * @returns {Array<Array<string>>} 2D array of terrain types
 */
export function generateNoiseBasedTerrain(config) {
  // Implementation
}
```

### CSS

- Use BEM-like naming: `hex-battlegrounds-component-element`
- Group related styles together
- Add comments for complex sections
- Use CSS variables for colors and common values

### Localization

- All user-facing text must be in localization files
- Use descriptive keys: `HEX_BATTLEGROUNDS.Dialog.Generate`
- Provide context in comments for translators

## Submitting Changes

### Pull Request Guidelines

- **Title**: Clear, concise description of changes
- **Description**: Explain what and why, not how
- **Testing**: Describe how you tested the changes
- **Screenshots**: Include for UI changes
- **Breaking Changes**: Clearly document any breaking changes
- **Documentation**: Update relevant documentation

### Commit Messages

Follow conventional commit format:

```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding tests
- `chore`: Maintenance tasks

Example:
```
feat(generator): add cellular automata algorithm

Implements cellular automata terrain generation as an alternative
to noise-based generation. Provides more distinct terrain regions.

Closes #42
```

## Testing

### Manual Testing Checklist

Before submitting a PR, test:

- [ ] Module loads without errors
- [ ] Terrain generation works with default settings
- [ ] Terrain generation works with custom settings
- [ ] Scene is created correctly in Foundry
- [ ] No console errors or warnings
- [ ] Works with Levels module enabled/disabled
- [ ] Settings persist correctly
- [ ] UI is responsive and functional

### Browser Testing

Test in at least two browsers:
- Chrome/Edge
- Firefox
- Safari (if available)

## Getting Help

- **Discord**: Join the Foundry VTT Discord
- **GitHub Issues**: Ask questions in issues
- **Documentation**: Check the [Wiki](https://github.com/yourusername/hex-battlegrounds/wiki)

## Recognition

Contributors will be:
- Listed in CHANGELOG.md
- Credited in module.json
- Thanked in release notes

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Hex Battlegrounds!
