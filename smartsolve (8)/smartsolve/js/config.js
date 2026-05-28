const SmartSolveConfig = {
site: {
name: 'SmartSolve',
url: 'https://restless-dust-ded9.luka-norcott.workers.dev',
supportEmail: 'support@smartsolve.uk',
staffEmail: 'admin@smartsolve.uk',
madeIn: 'Essex',
},
d1: {
databaseId: 'YOUR_D1_DATABASE_ID',
binding: 'DB',
},
google: {
clientId: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
redirectUri: 'https://restless-dust-ded9.luka-norcott.workers.dev/auth/google/callback',
},
stripe: {
publishableKey: 'pk_live_YOUR_STRIPE_PUBLISHABLE_KEY',
premiumPriceId: 'price_YOUR_PRICE_ID',
currency: 'gbp',
amount: 499, 
},
anthropic: {
model: 'claude-sonnet-4-20250514',
workerEndpoint: '/api/solve-image',
},
plans: {
free: {
name: 'Free',
price: 0,
solvesPerHomework: 1,
apiType: 'shared',
},
premium: {
name: 'Premium',
price: 499, 
displayPrice: '£4.99',
billing: 'one-time',
solvesPerHomework: 4,
apiType: 'dedicated',
},
},
flagging: {
maxSolveSpeedSecondsPerQuestion: 30,
maxLoginIPsPerHour: 5,
maxSolvesPerDay: 50,
maxRepeatSubmissionsIn5Min: 3,
flagAfterNEvents: 3,
},
};
if (typeof window !== 'undefined') {
window.SS = SmartSolveConfig;
}
if (typeof module !== 'undefined') {
module.exports = SmartSolveConfig;
}