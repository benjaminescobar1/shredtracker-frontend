# Changelog

All notable changes to the ShredTracker frontend will be documented in this file.

This project follows the Keep a Changelog format and Semantic Versioning.


## [Unreleased]

### Added
- Show Password checkbox on the login page.
- Username or email login.
- Username field during account registration.
- Personalized dashboard welcome message.
- Profile icon and username dropdown.
- My Profile page.
- Account Settings page.
- Ability to update name and username.
- Account update success and error messages.
- Responsive profile and account settings styling.

### Changed
- Moved Logout into the profile dropdown.
- Improved profile dropdown sizing and readability.
- Centralized authenticated user information in App.jsx.
- Updated account information immediately across the application.
- Improved registration and username validation.

### Security
- Protected profile and account settings routes.
- Preserved authentication for existing email-based accounts.
- Restricted email editing through Account Settings.

### Verified
- Manual frontend integration tests passed.
- Account updates persist after refreshing.
- Updated username and original email login work.
- Existing account access and fitness records retained.
- Production build completed successfully.

### Known Issues
- JavaScript bundle exceeds the 500 kB warning threshold.
- Automated browser testing deferred to a future release.

### Pending
- Change Password functionality.
- Forgot Password and email recovery.
- Authentication rate limiting.
