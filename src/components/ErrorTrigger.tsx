import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error from ErrorTrigger');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Test Error Boundary
    </button>
  );
}
