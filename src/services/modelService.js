/**
 * Service wich will call BioBERT model by REST API
 * And returns response from AI.
 */

const axios = require('axios');

/**
 * Call our model through REST API and return answer
 * and sends a response back via return.
 * @param {object} data - The data payload to request BioBERT model
 */
async function callModelAPI(data) {
  //TODO 
  throw new Error('callModelAPI NOT IMPLEMENTED');
}

module.exports = { callModelAPI };
