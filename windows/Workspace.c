// Umut Workspace for Windows. No installer, local service or binary downloader.
#define UNICODE
#define _UNICODE
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <shellapi.h>
#include <shlobj.h>
#include <strsafe.h>

#define WORKSPACE_URL L"https://umut-workspace-mobile.cgaler803.chatgpt.site/?desktop=1"

static BOOL openWindow(const wchar_t *relativePath, int folder) {
    wchar_t path[MAX_PATH];
    if (FAILED(SHGetFolderPathW(NULL, folder, NULL, SHGFP_TYPE_CURRENT, path))) return FALSE;
    if (FAILED(StringCchCatW(path, ARRAYSIZE(path), relativePath))) return FALSE;
    DWORD flags = GetFileAttributesW(path);
    if (flags == INVALID_FILE_ATTRIBUTES || (flags & FILE_ATTRIBUTE_DIRECTORY)) return FALSE;

    // Retain the browser's normal profile (IndexedDB, file permissions and sign-in).
    HINSTANCE result = ShellExecuteW(NULL, L"open", path, L"--app=" WORKSPACE_URL, NULL, SW_SHOWNORMAL);
    return (INT_PTR)result > 32;
}

static BOOL launch(BOOL chrome) {
    const wchar_t *app = chrome ? L"\\Google\\Chrome\\Application\\chrome.exe"
                                : L"\\Microsoft\\Edge\\Application\\msedge.exe";
    return openWindow(app, CSIDL_PROGRAM_FILES) ||
           openWindow(app, CSIDL_PROGRAM_FILESX86) ||
           openWindow(app, CSIDL_LOCAL_APPDATA);
}

int WINAPI WinMain(HINSTANCE instance, HINSTANCE prev, LPSTR args, int show) {
    (void)instance; (void)prev; (void)args; (void)show;
    wchar_t preferred[128] = {0};
    DWORD size = sizeof(preferred);
    LONG status = RegGetValueW(HKEY_CURRENT_USER,
        L"Software\\Microsoft\\Windows\\Shell\\Associations\\UrlAssociations\\https\\UserChoice",
        L"ProgId", RRF_RT_REG_SZ, NULL, preferred, &size);
    BOOL chrome = status == ERROR_SUCCESS && CompareStringOrdinal(
        preferred, 6, L"Chrome", 6, TRUE) == CSTR_EQUAL;
    if (launch(chrome) || launch(!chrome)) return 0;

    // Nonstandard installations or other browsers: use the registered HTTPS handler.
    if ((INT_PTR)ShellExecuteW(NULL, L"open", WORKSPACE_URL, NULL, NULL, SW_SHOWNORMAL) > 32) return 0;
    MessageBoxW(NULL,
        L"Workspace açılamadı. Edge veya Chrome ile bu adresi açabilirsin:\n\n" WORKSPACE_URL,
        L"Umut Workspace", MB_OK | MB_ICONERROR);
    return 1;
}
