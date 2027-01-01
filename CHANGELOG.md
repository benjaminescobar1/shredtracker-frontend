# Changelog

All notable changes to the ShredTracker frontend will be documented in this file.

This project follows the Keep a Changelog format and Semantic Versioning.

## [Unreleased]

### Added

- Show Password checkbox on the login page.
- Ability to toggle password visibility without clearing the entered password.
- Dedicated checkbox styling for consistent alignment and appearance.

### Verified

- Passed all 7 password visibility functional tests.
- Passed all 7 authentication regression tests.
- Successfully completed the production build.

### Known Issues

- Production JavaScript bundle exceeds Vite's recommended chunk size threshold. Code splitting will be evaluated in a future performance update.