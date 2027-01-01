
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function ProfileMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const navigate = useNavigate();

  const displayName =
    user?.username || user?.name || 'Athlete';

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function handleNavigation(path) {
    setIsOpen(false);
    navigate(path);
  }

  function handleLogout() {
    setIsOpen(false);
    onLogout();
  }

  return (
    <div className="profile-menu" ref={menuRef}>
      <button
        ref={buttonRef}
        type="button"
        className="profile-menu-trigger"
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'profile-dropdown' : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          className="profile-avatar"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 22v-2a8 8 0 0 1 16 0v2" />
        </svg>

        <span>{displayName}</span>
        <span aria-hidden="true">▾</span>
      </button>

      {isOpen && (
        <div
          className="profile-dropdown"
          id="profile-dropdown"
        >
          <div className="profile-dropdown-user">
            <strong>{displayName}</strong>
            <small>{user?.email}</small>
          </div>

          <button
            type="button"
            onClick={() => handleNavigation('/profile')}
          >
            My Profile
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('/account-settings')}
          >
            Account Settings
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('/change-password')}
          >
            Change Password
          </button>

          <hr />

          <button
            type="button"
            className="profile-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;
