const axios = require('axios')

/**
 * Call our model through REST API and return answer
 * and sends a response back via return.
 * @param {object} data - The data payload to request BioBERT model
 */
async function callModelAPI(data) {
	try {
		const response = await axios.post(
			'http://127.0.0.1:5000/process',
			{
				text: data.text,
			},
			{
				headers: {
					'Content-Type': 'application/json',
				},
			}
		)

		return response.data
	} catch (error) {
		console.error('Error calling model BioBERT:', error.message)
		throw new Error('Error communicating with Python server')
	}
}

module.exports = { callModelAPI }
