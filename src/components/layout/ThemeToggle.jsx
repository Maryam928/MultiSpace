import { Moon, Sun } from 'lucide-react';
import IconButton from '../ui/IconButton';
import { useTheme } from '../../contexts/ThemeContext';

/** Switches between light and dark. "System" can be chosen in Settings. */
export default function ThemeToggle() {
  const { resolved, toggleTheme } = useTheme();
  return (
    <IconButton
      icon={resolved === 'dark' ? Sun : Moon}
      label={resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
    />
  );
}
