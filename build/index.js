import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { execFile } from "node:child_process";
import { access } from "node:fs/promises";
import path from "node:path";
const MAX_BUFFER = 50 * 1024 * 1024; // 50 MB for high-res screens
function resolveAdbPath() {
    if (process.env.ADB_PATH) {
        return process.env.ADB_PATH;
    }
    const sdkRoot = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
    if (sdkRoot) {
        return path.join(sdkRoot, "platform-tools", "adb");
    }
    return "adb";
}
async function validateAdbPath(adbPath) {
    if (adbPath === "adb")
        return; // rely on PATH
    try {
        await access(adbPath);
    }
    catch {
        throw new Error(`ADB not found at ${adbPath}. Set ADB_PATH, ANDROID_HOME, or ensure adb is in PATH.`);
    }
}
function execAdb(args) {
    const adbPath = resolveAdbPath();
    return new Promise((resolve, reject) => {
        const proc = execFile(adbPath, args, { maxBuffer: MAX_BUFFER, encoding: "buffer" }, (error, stdout, stderr) => {
            if (error) {
                reject(new Error(`ADB command failed: ${error.message}\n${stderr?.toString() ?? ""}`));
                return;
            }
            resolve({
                stdout: stdout,
                stderr: stderr.toString(),
            });
        });
    });
}
async function handleListDevices() {
    const { stdout } = await execAdb(["devices", "-l"]);
    return stdout.toString();
}
async function handleTakeScreenshot(deviceId) {
    const args = [];
    if (deviceId) {
        args.push("-s", deviceId);
    }
    args.push("exec-out", "screencap", "-p");
    const { stdout } = await execAdb(args);
    if (stdout.length === 0) {
        throw new Error("Screenshot returned empty data. Is a device connected and the screen on?");
    }
    return stdout.toString("base64");
}
const server = new McpServer({
    name: "checkui",
    version: "1.0.0",
});
server.tool("list_devices", "List connected Android devices and emulators via ADB. Call this to verify connectivity before taking screenshots.", {}, async () => {
    try {
        const adbPath = resolveAdbPath();
        await validateAdbPath(adbPath);
        const output = await handleListDevices();
        return {
            content: [{ type: "text", text: output }],
        };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            content: [{ type: "text", text: `Error listing devices: ${message}` }],
            isError: true,
        };
    }
});
server.tool("take_screenshot", "Capture a screenshot from a connected Android device or emulator via ADB. Returns the screenshot as a PNG image for visual analysis.", {
    device_id: z
        .string()
        .optional()
        .describe("Target device serial (from list_devices). Omit if only one device is connected."),
}, async ({ device_id }) => {
    try {
        const adbPath = resolveAdbPath();
        await validateAdbPath(adbPath);
        const base64Png = await handleTakeScreenshot(device_id);
        return {
            content: [
                {
                    type: "image",
                    data: base64Png,
                    mimeType: "image/png",
                },
            ],
        };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            content: [{ type: "text", text: `Error taking screenshot: ${message}` }],
            isError: true,
        };
    }
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
