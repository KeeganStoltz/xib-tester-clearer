/**
 * API service that uses the dynamic base URL resolved from the active Cognito pool.
 * All requests include the Cognito ID token as a Bearer token.
 */

/**
 * Clears the lead associated with the given phone number.
 *
 * @param {string} apiBaseUrl - The base URL for the current environment.
 * @param {string} bearerToken - The Cognito JWT token to send as Bearer auth.
 * @param {string} phone - The phone number whose lead should be cleared.
 * @param {string} type - Backend operation type required by the endpoint.
 * @returns {Promise<object>} The API response body.
 */
export async function clearLead(apiBaseUrl, bearerToken, phone, type = 'clearMe') {
  const url = `${apiBaseUrl}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ type, cellNumber: phone }),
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
