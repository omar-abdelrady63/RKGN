import { createContext } from 'react';

const ColorModeContext = createContext({
  mode: 'dark',
  toggleColorMode: () => {},
});

export default ColorModeContext;
