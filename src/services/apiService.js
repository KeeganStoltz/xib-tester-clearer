/**
 * API service that uses the dynamic base URL resolved from the active Cognito pool.
 * All requests include the Cognito ID token as a Bearer token.
 */

/**
 * Clears the lead associated with the given phone number.
 *
 * @param {string} apiBaseUrl - The base URL for the current environment.
 * @param {string} idToken    - The Cognito ID JWT token.
 * @param {string} phoneNumber - The phone number whose lead should be cleared.
 * @returns {Promise<object>} The API response body.
 */
export async function clearLead(apiBaseUrl, idToken, phoneNumber) {
  const url = `${apiBaseUrl}/leads/clear`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ phoneNumber }),
  });

  let data;
  const contentType = response.headers.get('Content-Type') ?? '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = { message: text };
  }

  if (!response.ok) {
    const message = data?.message ?? `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}
