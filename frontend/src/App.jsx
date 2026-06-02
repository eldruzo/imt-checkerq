/**
 * @fileoverview Root application component.
 * Owns global navigation state and renders the active screen.
 *
 * Valid screen keys: `"form"` | `"list"` | `"detail"` | `"edit"` | `"result"`
 * @module App
 */

import { useState } from 'react';
import FormScreen   from './screens/FormScreen';
import ListScreen   from './screens/ListScreen';
import DetailScreen from './screens/DetailScreen';
import EditScreen   from './screens/EditScreen';
import ResultScreen from './screens/ResultScreen';

/**
 * Root component. Uses a state-machine for navigation — there is no router
 * library; `screen` IS the router.
 *
 * @returns {JSX.Element} The currently active screen.
 */
export default function App() {
  const [screen, setScreen] = useState('form');
  const [params, setParams] = useState({});

  /**
   * Switches the active screen and stores any data the target screen needs.
   *
   * @param {string} to     - Target screen key.
   * @param {Object} [data] - Payload for the target screen (e.g. `{ phone }` or `{ record }`).
   */
  function navigate(to, data = {}) {
    setParams(data);
    setScreen(to);
  }

  switch (screen) {
    case 'list':   return <ListScreen onNavigate={navigate} />;
    case 'detail': return <DetailScreen phone={params.phone} onNavigate={navigate} />;
    case 'edit':   return <EditScreen   phone={params.phone} onNavigate={navigate} />;
    case 'result': return <ResultScreen record={params.record} onNavigate={navigate} />;
    default:       return <FormScreen   onNavigate={navigate} />;
  }
}
