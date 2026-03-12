import * as cp from 'child_process';
import * as util from 'util';

const exec = util.promisify(cp.exec);

export interface GeminiResponse {
    content: string;
    error?: string;
}

export class GeminiCLI {
    /**
     * Executes a prompt using the Gemini CLI.
     * Note: This assumes the user has already logged in via `npx @google/gemini-cli login`.
     */
    public static async prompt(message: string): Promise<GeminiResponse> {
        try {
            // Using npx to ensure we use the same version and handles pathing
            const command = `npx @google/gemini-cli prompt "${message.replace(/"/g, '\\"')}"`;
            const { stdout, stderr } = await exec(command);

            if (stderr && !stdout) {
                return { content: '', error: stderr };
            }

            return { content: stdout.trim() };
        } catch (error: any) {
            return { content: '', error: error.message };
        }
    }

    /**
     * Checks if the user is authenticated with Gemini CLI.
     */
    public static async checkAuth(): Promise<boolean> {
        try {
            // Running a simple command to check if it fails with auth error
            const { stdout } = await exec('npx @google/gemini-cli prompt "hello" --plan');
            return true;
        } catch (error) {
            return false;
        }
    }
}
