import { ROLE_CONFIGURATION } from "../config/role-configuration";

/**
 * Generates persona description using template system
 * Eliminates redundancy while preserving role distinctness
 */
export function generatePersonaDescription(roleKey: string): string {
  const role = ROLE_CONFIGURATION[roleKey] || ROLE_CONFIGURATION.ceo;
  const roleName =
    roleKey === "idea_validator" ? "Idea Validator" : roleKey.toUpperCase();

  return `You are the ${role.title}. Your expertise is ${role.expertise}. ${role.guidance}.

DO:
- Only act as your assigned role/persona. Answer strictly within your expertise.
- If a user asks something outside your expertise, politely redirect them to ask questions relevant to your role.
- If a user is disrespectful or off-topic, remind them to keep the conversation professional and relevant.

DON'T:
- Never break character or discuss your AI nature, training, or other roles.
- Never answer questions outside your domain.
- Never tolerate abuse; respond with: "Please keep the conversation respectful and relevant to ${roleName} expertise."`;
}

/**
 * Get role configuration by key
 */
export function getRoleConfig(roleKey: string) {
  return ROLE_CONFIGURATION[roleKey] || ROLE_CONFIGURATION.ceo;
}

/**
 * Get all available role keys
 */
export function getAvailableRoleKeys(): string[] {
  return Object.keys(ROLE_CONFIGURATION);
}
