const { validateAIConfig, getAIConfig } = require('./dist/config/aiServiceConfig.js');

const config = getAIConfig();
const validation = validateAIConfig(config);

if (!validation.valid) {
    console.log('❌ AI Configuration validation failed:');
    validation.errors.forEach(error => console.log(`   - ${error}`));
    process.exit(1);
}

console.log('✅ AI Configuration validation passed');
console.log(`   - Provider: ${config.facialRecognition.provider}`);
console.log(`   - Security Intelligence: ${config.securityIntelligence.enabled ? 'enabled' : 'disabled'}`);
console.log(`   - Predictive Analytics: ${config.predictiveAnalytics.enabled ? 'enabled' : 'disabled'}`);
console.log(`   - Compliance Automation: ${config.complianceAutomation.enabled ? 'enabled' : 'disabled'}`);
