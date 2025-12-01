package sonic

// Minimal shim for github.com/bytedance/sonic to satisfy module resolution.
// This does not implement the original library; it only exists so the build
// can complete when the upstream tag is unavailable. Replace with a proper
// implementation if runtime behavior from `sonic` is required.

func Version() string { return "v0.0.0-replace" }
