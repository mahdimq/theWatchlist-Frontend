// Helper functions to help calculate the movie runtime
export const calculateTime = (time) => {
	if (!Number.isFinite(time) || time <= 0) return 'Unknown';
	const hours = Math.floor(time / 60);
	const mins = time % 60;
	return `${hours}h ${mins}m`;
};

// Helper function to calculate formatted date
export const formatDate = (date) => {
	// NEED TO ADD DATE FORMATTER IN HERE
	if (!date) return 'Unknown';
	const d = new Date(date + 'T00:00:00');
	return Number.isNaN(d.getTime()) ? 'Unknown' : d.toDateString();
};

// Convert a number to money formatting
export const convertMoney = (money) => {
	const formatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		minimumFractionDigits: 0
	});
	return formatter.format(money);
};
