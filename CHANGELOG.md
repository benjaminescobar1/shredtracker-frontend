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
- Forgot Password and email recovery.
- Authentication rate limiting.

### Added
- Change Password page.
- Current, new, and confirmation password fields.
- Independent Show/Hide password controls.
- Password validation and error messages.
- Password change success notification.
- Responsive password settings styling.

### Changed
- Enabled Change Password in the profile dropdown.
- Automatically redirect users to Login after password changes.
- Clear frontend authentication state after password changes.

### Fixed
- Password change confirmation disappearing during logout.
- Preserve confirmation through redirection using sessionStorage.

### Security
- Protected Change Password route.
- Require reauthentication after successful password changes.
- Passwords are never stored in browser storage.

### Verified
- Change Password frontend integration: 16/16 tests passed.
- Password visibility controls verified.
- Automatic logout and reauthentication verified.
- Password change confirmation verified.
