/**
 * Mock VS Code API for unit tests
 * This allows testing utilities without loading the full VS Code extension host
 */

// Conditional classes to avoid errors when modules try to extend them
class MockEventEmitter {
    private listeners: Array<(data: any) => void> = [];
    event: any;
    constructor() {
        this.event = (listener: (data: any) => void) => {
            this.listeners.push(listener);
            return { dispose: () => {} };
        };
    }
    fire(data: any) { this.listeners.forEach(l => l(data)); }
    dispose() {}
}

class MockCancellationTokenSource {
    token = {
        isCancellationRequested: false,
        onCancellationRequested: { event: () => ({ dispose: () => {} }) }
    };
    cancel() {}
    dispose() {}
}

class MockTreeItem {
    constructor(public label?: string, public collapsibleState?: any) {}
}

class MockCompletionItem {
    constructor(label: string) {}
}

class MockPosition {
    constructor(line: number, character: number) {}
}

class MockRange {
    constructor(startLine: number, startCharacter: number, endLine: number, endCharacter: number) {}
}

class MockTask {
    definition: any;
    scope: any;
    name: string;
    source: string;
    execution: any;
    presentationOptions: any = {};

    constructor(definition: any, scope: any, name: string, source: string, execution: any) {
        this.definition = definition;
        this.scope = scope;
        this.name = name;
        this.source = source;
        this.execution = execution;
    }
}

// Create a mock vscode module
const mockVSCode = {
    ConfigurationTarget: {
        Global: 1,
        Workspace: 2,
        WorkspaceFolder: 3
    },
    ExtensionMode: {
        Production: 1,
        Development: 2,
        Test: 3
    },
    EventEmitter: MockEventEmitter,
    CancellationTokenSource: MockCancellationTokenSource,
    TreeItem: MockTreeItem,
    ThemeIcon: class { constructor(public id: string) {} },
    TreeItemCollapsibleState: {
        Collapsed: 1,
        Expanded: 2,
        None: 0
    },
    CompletionItem: MockCompletionItem,
    Position: MockPosition,
    Range: MockRange,
    Task: MockTask,
    TaskScope: {
        Workspace: "workspace"
    },
    TaskRevealKind: {
        Always: 1
    },
    TaskPanelKind: {
        Dedicated: 2
    },
    commands: {
        executeCommand: async (_command: string, ..._args: any[]) => undefined
    },
    tasks: {
        executeTask: async (task: any) => ({ task, terminate: () => {} })
    },
    debug: {
        onDidStartDebugSession: () => ({ dispose: () => {} }),
        onDidTerminateDebugSession: () => ({ dispose: () => {} })
    },
    Uri: {
        file: (path: string) => ({ fsPath: path, path }),
        parse: (uri: string) => ({ fsPath: uri, path: uri })
    },
    window: {
        createOutputChannel: () => ({
            append: () => {},
            appendLine: () => {},
            clear: () => {},
            dispose: () => {},
            hide: () => {},
            show: () => {}
        }),
        createStatusBarItem: () => ({
            text: '',
            tooltip: '',
            command: '',
            show: () => {},
            hide: () => {},
            dispose: () => {}
        }),
        createTerminal: () => ({ show: () => {}, dispose: () => {} }),
        terminals: [],
        showInformationMessage: () => Promise.resolve(undefined),
        showWarningMessage: () => Promise.resolve(undefined),
        showErrorMessage: () => Promise.resolve(undefined)
    },
    workspace: {
        onDidChangeConfiguration: () => ({ dispose: () => {} }),
        getConfiguration: () => ({
            get: () => undefined,
            has: () => false,
            inspect: () => undefined,
            update: () => Promise.resolve()
        }),
        createFileSystemWatcher: () => ({
            onDidCreate: () => ({ dispose: () => {} }),
            onDidChange: () => ({ dispose: () => {} }),
            onDidDelete: () => ({ dispose: () => {} }),
            dispose: () => {}
        }),
        workspaceFolders: []
    },
    ProgressLocation: {
        Notification: 15,
        Window: 10,
        SourceControl: 1
    },
    lm: {
        registerTool: () => ({ dispose: () => {} })
    },
    chat: {
        createChatParticipant: () => ({ dispose: () => {} })
    }
};

// Intercept require('vscode') calls
const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function(id: string) {
    if (id === 'vscode') {
        return mockVSCode;
    }
    return originalRequire.apply(this, arguments);
};

export default mockVSCode;
