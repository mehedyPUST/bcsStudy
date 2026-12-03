module.exports=[(()=>{"use strict";return["[project]/src/components/AuthGate.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AuthGate",
    ()=>AuthGate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-right.js [app-ssr] (ecmascript) <export default as ArrowRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-open.js [app-ssr] (ecmascript) <export default as BookOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-ssr] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/clock.js [app-ssr] (ecmascript) <export default as Clock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-check.js [app-ssr] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
'use client';
;
;
;
;
;
function AuthGate() {
    const { signInWithGoogle, signingIn, authError } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [imgError, setImgError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "border-b border-slate-200 bg-white",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            href: "#top",
                            className: "font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0",
                            children: "BCS Prep Desk"
                        }, void 0, false, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 17,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                            className: "hidden md:flex items-center gap-6 text-sm font-medium text-slate-600",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: "#curriculum",
                                    className: "hover:text-slate-900 transition-colors whitespace-nowrap shrink-0",
                                    children: "Curriculum"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 25,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: "#workflow",
                                    className: "hover:text-slate-900 transition-colors whitespace-nowrap shrink-0",
                                    children: "Exam Engine"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 31,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: "#marks",
                                    className: "hover:text-slate-900 transition-colors whitespace-nowrap shrink-0",
                                    children: "200-Mark Grid"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 37,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 24,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center shrink-0",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: signInWithGoogle,
                                disabled: signingIn,
                                className: "px-4 py-2 text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                                children: signingIn ? 'Signing in...' : 'Sign in with Google'
                            }, void 0, false, {
                                fileName: "[project]/src/components/AuthGate.tsx",
                                lineNumber: 46,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 45,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/AuthGate.tsx",
                    lineNumber: 16,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/AuthGate.tsx",
                lineNumber: 15,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                id: "top",
                className: "flex-1",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "max-w-6xl mx-auto px-6 py-12 lg:py-16",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "lg:col-span-6 flex flex-col justify-between py-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm font-medium text-emerald-800 mb-3",
                                                    children: "Bangladesh Civil Service · Personal Study Desk"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 64,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                                    className: "font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-[1.15] tracking-tight text-wrap-balance mb-5",
                                                    children: "Structured preparation for all 200 BCS marks."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 67,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-base text-slate-600 leading-relaxed max-w-xl mb-8",
                                                    children: "Track every syllabus topic across 10 official subjects, drill authentic MCQs with instant Bangla and English explanations, take negative-marked model tests, and keep your personal mistake vault and revision notes synced to your private account."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 70,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex flex-wrap items-center gap-4",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: signInWithGoogle,
                                                        disabled: signingIn,
                                                        className: "inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: signingIn ? 'Connecting account...' : 'Open My Study Workspace'
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/AuthGate.tsx",
                                                                lineNumber: 83,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                                className: "w-4 h-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/AuthGate.tsx",
                                                                lineNumber: 84,
                                                                columnNumber: 21
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/AuthGate.tsx",
                                                        lineNumber: 77,
                                                        columnNumber: 19
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 76,
                                                    columnNumber: 17
                                                }, this),
                                                authError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "mt-4 text-sm text-rose-700",
                                                    role: "alert",
                                                    children: authError
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 89,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 63,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mt-10 pt-6 border-t border-slate-200 grid grid-cols-3 gap-6",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "font-mono-tabular text-2xl font-semibold text-slate-900",
                                                            children: "10"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/AuthGate.tsx",
                                                            lineNumber: 97,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-xs text-slate-500 mt-1",
                                                            children: "Official Subjects"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/AuthGate.tsx",
                                                            lineNumber: 98,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 96,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "font-mono-tabular text-2xl font-semibold text-slate-900",
                                                            children: "200"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/AuthGate.tsx",
                                                            lineNumber: 101,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-xs text-slate-500 mt-1",
                                                            children: "Preliminary Marks"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/AuthGate.tsx",
                                                            lineNumber: 102,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 100,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "font-mono-tabular text-2xl font-semibold text-slate-900",
                                                            children: "-0.50"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/AuthGate.tsx",
                                                            lineNumber: 105,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-xs text-slate-500 mt-1",
                                                            children: "Negative Marking"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/AuthGate.tsx",
                                                            lineNumber: 106,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 104,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 95,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 62,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "lg:col-span-6",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100",
                                        children: !imgError ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                            src: "/images/bcs_study_desk.jpg",
                                            alt: "Quiet BCS preparation study desk with hardcover books, fountain pen, and handwritten notes in morning light",
                                            referrerPolicy: "no-referrer",
                                            onError: ()=>setImgError(true),
                                            className: "w-full h-full object-cover"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 114,
                                            columnNumber: 19
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-100 to-emerald-50 text-center",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                                                    className: "w-10 h-10 text-emerald-800 mb-3"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 123,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "font-display text-lg font-semibold text-slate-900",
                                                    children: "BCS Preliminary & Written Desk"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 124,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-600 mt-1 max-w-xs",
                                                    children: "Personal syllabus tracker, timed model tests, and cloud-synced study logs."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 127,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 122,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/AuthGate.tsx",
                                        lineNumber: 112,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 111,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 61,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/AuthGate.tsx",
                        lineNumber: 60,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        id: "workflow",
                        className: "border-t border-slate-200 bg-white",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "max-w-6xl mx-auto px-6 py-14",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "max-w-2xl mb-10",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "font-display text-2xl font-bold text-slate-900",
                                            children: "Built around a serious aspirant's daily routine"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 141,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-sm text-slate-600 mt-2",
                                            children: "Every view connects directly to your private cloud database so your progress stays intact across sessions."
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 144,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 140,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-1 md:grid-cols-3 gap-8",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "border border-slate-200 rounded-xl p-6 bg-[#F8FAFC]",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                    className: "w-5 h-5 text-emerald-800 mb-3"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 152,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                    className: "text-base font-semibold text-slate-900 mb-2",
                                                    children: "01. Syllabus & Mistake Mastery"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 153,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-600 leading-relaxed",
                                                    children: "Mark topics from Not Started to Mastered with confidence scores, and automatically collect wrong MCQ answers for targeted revision."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 156,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 151,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "border border-slate-200 rounded-xl p-6 bg-[#F8FAFC]",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__["Clock"], {
                                                    className: "w-5 h-5 text-emerald-800 mb-3"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 163,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                    className: "text-base font-semibold text-slate-900 mb-2",
                                                    children: "02. Timed Negative-Marked Tests"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 164,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-600 leading-relaxed",
                                                    children: "Simulate real BCS exam pressure with countdown timers, question palettes, and automatic +1 / -0.50 net score computation."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 167,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 162,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "border border-slate-200 rounded-xl p-6 bg-[#F8FAFC]",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"], {
                                                    className: "w-5 h-5 text-emerald-800 mb-3"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 174,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                    className: "text-base font-semibold text-slate-900 mb-2",
                                                    children: "03. Private Cloud Notes & Bank"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 175,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-600 leading-relaxed",
                                                    children: "Save personal mnemonics, add custom MCQs from your books or digests, and log daily focused study hours securely under your account."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 178,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 173,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 150,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 139,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/AuthGate.tsx",
                        lineNumber: 138,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        id: "marks",
                        className: "border-t border-slate-200 bg-[#F8FAFC]",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            id: "curriculum",
                            className: "max-w-6xl mx-auto px-6 py-14",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    className: "font-display text-2xl font-bold text-slate-900",
                                                    children: "Official BCS Preliminary Distribution"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 192,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-600 mt-1",
                                                    children: "All 10 PSC-prescribed subjects organized by mark weight."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/AuthGate.tsx",
                                                    lineNumber: 195,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 191,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-sm font-mono-tabular text-slate-600",
                                            children: "Total: 200 Marks"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/AuthGate.tsx",
                                            lineNumber: 199,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 190,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "divide-y divide-slate-200",
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((subject, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 transition-colors",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-baseline gap-3",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "font-mono-tabular text-xs text-slate-400 w-6",
                                                                children: String(idx + 1).padStart(2, '0')
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/AuthGate.tsx",
                                                                lineNumber: 210,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "text-sm font-semibold text-slate-900",
                                                                        children: subject.nameBn
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/components/AuthGate.tsx",
                                                                        lineNumber: 214,
                                                                        columnNumber: 25
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "text-slate-400 mx-2",
                                                                        "aria-hidden": "true",
                                                                        children: "·"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/components/AuthGate.tsx",
                                                                        lineNumber: 217,
                                                                        columnNumber: 25
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "text-sm text-slate-600",
                                                                        children: subject.nameEn
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/components/AuthGate.tsx",
                                                                        lineNumber: 220,
                                                                        columnNumber: 25
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/components/AuthGate.tsx",
                                                                lineNumber: 213,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/AuthGate.tsx",
                                                        lineNumber: 209,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center gap-4 text-sm pl-9 sm:pl-0",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "text-xs text-slate-500 hidden md:inline",
                                                                children: subject.focusSummary
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/AuthGate.tsx",
                                                                lineNumber: 224,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "font-mono-tabular font-semibold text-emerald-800 whitespace-nowrap",
                                                                children: [
                                                                    subject.marks,
                                                                    " Marks"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/components/AuthGate.tsx",
                                                                lineNumber: 227,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/AuthGate.tsx",
                                                        lineNumber: 223,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, subject.id, true, {
                                                fileName: "[project]/src/components/AuthGate.tsx",
                                                lineNumber: 205,
                                                columnNumber: 19
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/AuthGate.tsx",
                                        lineNumber: 203,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/AuthGate.tsx",
                                    lineNumber: 202,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 189,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/AuthGate.tsx",
                        lineNumber: 188,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/AuthGate.tsx",
                lineNumber: 58,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
                className: "border-t border-slate-200 bg-white",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: "BCS Prep Desk · Personal Study Workspace"
                        }, void 0, false, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 241,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: "Authenticated private storage via Firebase Firestore"
                        }, void 0, false, {
                            fileName: "[project]/src/components/AuthGate.tsx",
                            lineNumber: 242,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/AuthGate.tsx",
                    lineNumber: 240,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/AuthGate.tsx",
                lineNumber: 239,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/AuthGate.tsx",
        lineNumber: 13,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/ErrorBoundary.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ErrorBoundary",
    ()=>ErrorBoundary
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-ssr] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rotate-ccw.js [app-ssr] (ecmascript) <export default as RotateCcw>");
'use client';
;
;
;
class ErrorBoundary extends __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Component"] {
    state = {
        hasError: false,
        message: ''
    };
    static getDerivedStateFromError(error) {
        let readable = error.message || 'An unexpected application error occurred.';
        try {
            const parsed = JSON.parse(error.message);
            if (parsed?.error) {
                readable = `Database operation (${parsed.operationType ?? 'read'}) failed on ${parsed.path ?? 'resource'}: ${parsed.error}`;
            }
        } catch  {
        // Keep original message if not JSON
        }
        return {
            hasError: true,
            message: readable
        };
    }
    componentDidCatch(error, errorInfo) {
        console.error('Uncaught ErrorBoundary exception:', error, errorInfo);
    }
    handleReload = ()=>{
        this.setState({
            hasError: false,
            message: ''
        });
        window.location.reload();
    };
    render() {
        if (this.state.hasError) {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-3 text-rose-700 mb-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                    className: "w-5 h-5 shrink-0"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ErrorBoundary.tsx",
                                    lineNumber: 53,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                    className: "text-lg font-semibold text-slate-900",
                                    children: "Something interrupted your study session"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ErrorBoundary.tsx",
                                    lineNumber: 54,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ErrorBoundary.tsx",
                            lineNumber: 52,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-sm text-slate-600 leading-relaxed mb-6 break-words",
                            children: this.state.message
                        }, void 0, false, {
                            fileName: "[project]/src/components/ErrorBoundary.tsx",
                            lineNumber: 56,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: this.handleReload,
                            className: "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                    className: "w-4 h-4"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ErrorBoundary.tsx",
                                    lineNumber: 64,
                                    columnNumber: 15
                                }, this),
                                "Reload workspace"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ErrorBoundary.tsx",
                            lineNumber: 59,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ErrorBoundary.tsx",
                    lineNumber: 51,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/ErrorBoundary.tsx",
                lineNumber: 50,
                columnNumber: 9
            }, this);
        }
        return this.props.children;
    }
}
}),"[project]/src/components/ModelTestView.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ModelTestView",
    ()=>ModelTestView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-ssr] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/clock.js [app-ssr] (ecmascript) <export default as Clock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/play.js [app-ssr] (ecmascript) <export default as Play>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rotate-ccw.js [app-ssr] (ecmascript) <export default as RotateCcw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-x.js [app-ssr] (ecmascript) <export default as XCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
const OPTION_LABELS = [
    'ক',
    'খ',
    'গ',
    'ঘ'
];
function shuffleArray(items) {
    const arr = [
        ...items
    ];
    for(let i = arr.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [
            arr[j],
            arr[i]
        ];
    }
    return arr;
}
function formatTimer(seconds) {
    const safe = Math.max(0, seconds);
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
function ModelTestView({ allQuestions, questionProgress, modelTests }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [phase, setPhase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('setup');
    const [mode, setMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('full_mock');
    const [subjectFilter, setSubjectFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [batchFilter, setBatchFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [questionCount, setQuestionCount] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(25);
    const [durationMinutes, setDurationMinutes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(20);
    const [examQuestions, setExamQuestions] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [answers, setAnswers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [activeIdx, setActiveIdx] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [secondsLeft, setSecondsLeft] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [elapsedSeconds, setElapsedSeconds] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const submitRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(async ()=>{});
    const availablePool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const base = batchFilter === 'all' ? allQuestions : allQuestions.filter((q)=>q.batchGroup === batchFilter);
        if (mode === 'mistake_drill') {
            return base.filter((q)=>{
                const prog = questionProgress[q.id];
                return prog?.lastWrong || prog?.bookmarked;
            });
        }
        if (mode === 'subject_test' && subjectFilter !== 'all') {
            return base.filter((q)=>q.subjectId === subjectFilter);
        }
        return base;
    }, [
        allQuestions,
        batchFilter,
        mode,
        subjectFilter,
        questionProgress
    ]);
    const handleStartTest = ()=>{
        if (availablePool.length === 0) return;
        const count = Math.min(questionCount, availablePool.length);
        const picked = shuffleArray(availablePool).slice(0, count);
        setExamQuestions(picked);
        setAnswers({});
        setActiveIdx(0);
        const totalSecs = Math.max(60, durationMinutes * 60);
        setSecondsLeft(totalSecs);
        setElapsedSeconds(0);
        setPhase('running');
    };
    const computeScore = ()=>{
        let answeredCount = 0;
        let correctCount = 0;
        let wrongCount = 0;
        examQuestions.forEach((q)=>{
            const chosen = answers[q.id];
            if (chosen !== undefined) {
                answeredCount += 1;
                if (chosen === q.correctIndex) {
                    correctCount += 1;
                } else {
                    wrongCount += 1;
                }
            }
        });
        const score = Number((correctCount - wrongCount * 0.5).toFixed(2));
        return {
            answeredCount,
            correctCount,
            wrongCount,
            score
        };
    };
    const handleSubmitExam = async ()=>{
        if (!user || submitting || phase !== 'running') return;
        setSubmitting(true);
        try {
            const { answeredCount, correctCount, wrongCount, score } = computeScore();
            const title = mode === 'full_mock' ? `Mixed BCS Mock (${examQuestions.length} Qs)` : mode === 'mistake_drill' ? `Mistake & Saved Drill (${examQuestions.length} Qs)` : `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][subjectFilter]?.nameEn ?? 'Subject'} Test`;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveModelTestResult"])(user.uid, {
                title,
                mode,
                subjectFilter: mode === 'subject_test' ? subjectFilter : 'all',
                totalQuestions: examQuestions.length,
                answeredCount,
                correctCount,
                wrongCount,
                score,
                durationSeconds: elapsedSeconds
            });
            // Update per-question progress for answered questions
            await Promise.all(examQuestions.map((q)=>{
                const chosen = answers[q.id];
                if (chosen === undefined) return Promise.resolve();
                return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["recordQuestionAttempt"])(user.uid, q.id, q.subjectId, chosen === q.correctIndex, questionProgress[q.id]);
            }));
            setPhase('summary');
        } finally{
            setSubmitting(false);
        }
    };
    submitRef.current = handleSubmitExam;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (phase !== 'running') return;
        const interval = window.setInterval(()=>{
            setElapsedSeconds((prev)=>prev + 1);
            setSecondsLeft((prev)=>{
                if (prev <= 1) {
                    window.clearInterval(interval);
                    void submitRef.current();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return ()=>window.clearInterval(interval);
    }, [
        phase
    ]);
    if (phase === 'running' && examQuestions.length > 0) {
        const activeQ = examQuestions[activeIdx];
        const answeredTotal = Object.keys(answers).length;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-6",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-xs text-slate-500",
                                    children: "BCS Negative Marking: +1.00 right · -0.50 wrong"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 198,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                    className: "font-display text-lg font-bold text-slate-900",
                                    children: [
                                        "Question ",
                                        activeIdx + 1,
                                        " of ",
                                        examQuestions.length
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 201,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 197,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: `inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono-tabular text-sm font-semibold ${secondsLeft < 60 ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-slate-50 border-slate-200 text-slate-900'}`,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__["Clock"], {
                                            className: "w-4 h-4"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 214,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: formatTimer(secondsLeft)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 215,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 207,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    disabled: submitting,
                                    onClick: handleSubmitExam,
                                    className: "px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer",
                                    children: submitting ? 'Submitting...' : `Submit Test (${answeredTotal}/${examQuestions.length})`
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 218,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 206,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ModelTestView.tsx",
                    lineNumber: 196,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-xs text-slate-500",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][activeQ.subjectId]?.nameBn
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 233,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mx-2",
                                            "aria-hidden": "true",
                                            children: "·"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 234,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: activeQ.source
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 235,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 232,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-lg font-semibold text-slate-900 leading-relaxed",
                                    children: activeQ.question
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 238,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-3",
                                    children: activeQ.options.map((opt, idx)=>{
                                        const selected = answers[activeQ.id] === idx;
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setAnswers((prev)=>({
                                                        ...prev,
                                                        [activeQ.id]: idx
                                                    })),
                                            className: `w-full px-4 py-3.5 text-left text-sm border rounded-lg transition-colors flex items-baseline gap-3 cursor-pointer ${selected ? 'bg-emerald-50 border-emerald-700 text-emerald-950 font-medium' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-mono-tabular text-xs font-semibold text-slate-500",
                                                    children: [
                                                        "(",
                                                        OPTION_LABELS[idx],
                                                        ")"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 261,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: opt
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 264,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, idx, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 246,
                                            columnNumber: 19
                                        }, this);
                                    })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 242,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "pt-4 border-t border-slate-200 flex items-center justify-between gap-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: activeIdx === 0,
                                                    onClick: ()=>setActiveIdx((i)=>Math.max(0, i - 1)),
                                                    className: "px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer",
                                                    children: "Previous"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 272,
                                                    columnNumber: 17
                                                }, this),
                                                answers[activeQ.id] !== undefined && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setAnswers((prev)=>{
                                                            const next = {
                                                                ...prev
                                                            };
                                                            delete next[activeQ.id];
                                                            return next;
                                                        }),
                                                    className: "px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer",
                                                    children: "Clear choice"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 281,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 271,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            disabled: activeIdx >= examQuestions.length - 1,
                                            onClick: ()=>setActiveIdx((i)=>Math.min(examQuestions.length - 1, i + 1)),
                                            className: "px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 rounded-lg cursor-pointer",
                                            children: "Next"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 297,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 270,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 231,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 self-start",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                    className: "text-xs font-semibold text-slate-700 mb-3",
                                    children: "OMR Question Palette"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 312,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-5 gap-2",
                                    children: examQuestions.map((q, idx)=>{
                                        const isAnswered = answers[q.id] !== undefined;
                                        const isCurrent = idx === activeIdx;
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setActiveIdx(idx),
                                            className: `h-9 text-xs font-mono-tabular font-medium rounded-lg border transition-colors cursor-pointer ${isCurrent ? 'border-slate-900 bg-slate-900 text-white' : isAnswered ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`,
                                            children: idx + 1
                                        }, q.id, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 320,
                                            columnNumber: 19
                                        }, this);
                                    })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 315,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-4 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono-tabular",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: [
                                                "Answered: ",
                                                answeredTotal
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 338,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: [
                                                "Skipped: ",
                                                examQuestions.length - answeredTotal
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 339,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 337,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 311,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ModelTestView.tsx",
                    lineNumber: 229,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/ModelTestView.tsx",
            lineNumber: 194,
            columnNumber: 7
        }, this);
    }
    if (phase === 'summary') {
        const { answeredCount, correctCount, wrongCount, score } = computeScore();
        const skippedCount = examQuestions.length - answeredCount;
        const accuracy = answeredCount > 0 ? Math.round(correctCount / answeredCount * 100) : 0;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-6",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white border border-slate-200 rounded-xl p-6 sm:p-8",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-emerald-800 font-medium",
                                            children: "Model Test Submitted"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 358,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "font-display text-2xl font-bold text-slate-900 mt-1",
                                            children: "Exam Scorecard & Solution Review"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 359,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 357,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>setPhase('setup'),
                                    className: "inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors self-start sm:self-auto cursor-pointer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                            className: "w-3.5 h-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 368,
                                            columnNumber: 15
                                        }, this),
                                        "New Model Test"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 363,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 356,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-2 sm:grid-cols-5 gap-4 pt-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-slate-500",
                                            children: "Net BCS Score"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 375,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "font-mono-tabular text-2xl font-bold text-emerald-800 mt-1",
                                            children: [
                                                score,
                                                " / ",
                                                examQuestions.length
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 376,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 374,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-slate-500",
                                            children: "Correct (+1)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 381,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "font-mono-tabular text-2xl font-semibold text-slate-900 mt-1",
                                            children: correctCount
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 382,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 380,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-slate-500",
                                            children: "Wrong (-0.50)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 387,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "font-mono-tabular text-2xl font-semibold text-rose-700 mt-1",
                                            children: wrongCount
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 388,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 386,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-slate-500",
                                            children: "Skipped (0)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 393,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "font-mono-tabular text-2xl font-semibold text-slate-600 mt-1",
                                            children: skippedCount
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 394,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 392,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-slate-500",
                                            children: "Accuracy"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 399,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "font-mono-tabular text-2xl font-semibold text-slate-900 mt-1",
                                            children: [
                                                accuracy,
                                                "%"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 400,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 398,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 373,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ModelTestView.tsx",
                    lineNumber: 355,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white border border-slate-200 rounded-xl divide-y divide-slate-200",
                    children: examQuestions.map((q, idx)=>{
                        const chosen = answers[q.id];
                        const isCorrect = chosen === q.correctIndex;
                        const isSkipped = chosen === undefined;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6 space-y-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-start justify-between gap-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-slate-500",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-mono-tabular",
                                                    children: [
                                                        "Q",
                                                        idx + 1
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 417,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "mx-2",
                                                    "aria-hidden": "true",
                                                    children: "·"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 418,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][q.subjectId]?.nameBn
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 419,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 416,
                                            columnNumber: 19
                                        }, this),
                                        isSkipped ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-xs font-medium text-slate-500",
                                            children: "Skipped (0.00)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 422,
                                            columnNumber: 21
                                        }, this) : isCorrect ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "inline-flex items-center gap-1 text-xs font-semibold text-emerald-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                    className: "w-3.5 h-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 425,
                                                    columnNumber: 23
                                                }, this),
                                                "Correct (+1.00)"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 424,
                                            columnNumber: 21
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "inline-flex items-center gap-1 text-xs font-semibold text-rose-700",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__["XCircle"], {
                                                    className: "w-3.5 h-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 430,
                                                    columnNumber: 23
                                                }, this),
                                                "Wrong (-0.50)"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 429,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 415,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                    className: "text-sm font-semibold text-slate-900",
                                    children: q.question
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 436,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-xs space-y-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-emerald-900",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-semibold",
                                                    children: "Correct Answer:"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 440,
                                                    columnNumber: 21
                                                }, this),
                                                " (",
                                                OPTION_LABELS[q.correctIndex],
                                                ")",
                                                ' ',
                                                q.options[q.correctIndex]
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 439,
                                            columnNumber: 19
                                        }, this),
                                        !isSkipped && !isCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-rose-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-semibold",
                                                    children: "Your Answer:"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 445,
                                                    columnNumber: 23
                                                }, this),
                                                " (",
                                                OPTION_LABELS[chosen],
                                                ")",
                                                ' ',
                                                q.options[chosen]
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 444,
                                            columnNumber: 21
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-slate-600 pt-1 leading-relaxed",
                                            children: q.explanation
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 449,
                                            columnNumber: 19
                                        }, this),
                                        q.updatedNote && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-emerald-900 pt-1 leading-relaxed",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-semibold",
                                                    children: "Updated Answer Note:"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 452,
                                                    columnNumber: 23
                                                }, this),
                                                " ",
                                                q.updatedNote
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 451,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 438,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, q.id, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 414,
                            columnNumber: 15
                        }, this);
                    })
                }, void 0, false, {
                    fileName: "[project]/src/components/ModelTestView.tsx",
                    lineNumber: 408,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/ModelTestView.tsx",
            lineNumber: 354,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "font-display text-2xl font-bold text-slate-900",
                        children: "Timed BCS Model Test Simulator"
                    }, void 0, false, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 467,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-slate-600 mt-1",
                        children: "Configure a timed exam with authentic PSC negative marking (+1.00 / -0.50)."
                    }, void 0, false, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 470,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ModelTestView.tsx",
                lineNumber: 466,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-6 space-y-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 md:grid-cols-3 gap-4",
                        children: [
                            {
                                id: 'full_mock',
                                title: 'Mixed BCS Mock',
                                desc: 'Randomized across all 10 BCS subjects'
                            },
                            {
                                id: 'subject_test',
                                title: 'Subject-Wise Test',
                                desc: 'Focused assessment on a single subject'
                            },
                            {
                                id: 'mistake_drill',
                                title: 'Mistake & Saved Drill',
                                desc: 'Re-test your previously wrong & bookmarked Qs'
                            }
                        ].map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setMode(item.id),
                                className: `p-4 text-left border rounded-xl transition-colors cursor-pointer ${mode === item.id ? 'border-emerald-700 bg-emerald-50/50' : 'border-slate-200 bg-white hover:bg-slate-50'}`,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-sm font-semibold text-slate-900",
                                        children: item.title
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 507,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs text-slate-500 mt-1",
                                        children: item.desc
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 508,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, item.id, true, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 497,
                                columnNumber: 13
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 477,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "BCS Archive Cycle"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 515,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: batchFilter,
                                        onChange: (e)=>setBatchFilter(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "all",
                                                children: "All Cycles (10th–50th BCS)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 521,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "45th-50th",
                                                children: "45th–50th BCS (Updated)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 522,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "35th-44th",
                                                children: "35th–44th BCS"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 523,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "10th-34th",
                                                children: "10th–34th BCS"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 524,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 516,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 514,
                                columnNumber: 11
                            }, this),
                            mode === 'subject_test' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Select Subject"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 530,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: subjectFilter,
                                        onChange: (e)=>setSubjectFilter(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "all",
                                                children: "All Subjects"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 536,
                                                columnNumber: 17
                                            }, this),
                                            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: s.id,
                                                    children: [
                                                        s.nameBn,
                                                        " (",
                                                        s.nameEn,
                                                        ")"
                                                    ]
                                                }, s.id, true, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 538,
                                                    columnNumber: 19
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 531,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 529,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: [
                                            "Questions (Available: ",
                                            availablePool.length,
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 547,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "number",
                                        min: 1,
                                        max: Math.max(1, availablePool.length),
                                        value: questionCount,
                                        onChange: (e)=>setQuestionCount(Number(e.target.value) || 10),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 550,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 546,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Time Limit (Minutes)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 561,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "number",
                                        min: 1,
                                        max: 180,
                                        value: durationMinutes,
                                        onChange: (e)=>setDurationMinutes(Number(e.target.value) || 10),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 562,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 560,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 513,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-xs text-slate-500",
                                children: availablePool.length === 0 ? 'No questions in this selection yet. Practice questions or switch mode.' : `Ready with ${Math.min(questionCount, availablePool.length)} questions · ${durationMinutes} min timer`
                            }, void 0, false, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 574,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                disabled: availablePool.length === 0,
                                onClick: handleStartTest,
                                className: "inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__["Play"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 585,
                                        columnNumber: 13
                                    }, this),
                                    "Start Model Test"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 579,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 573,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ModelTestView.tsx",
                lineNumber: 476,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "px-6 py-4 border-b border-slate-200 flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-sm font-semibold text-slate-900",
                                children: "Past Model Test History"
                            }, void 0, false, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 594,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-xs font-mono-tabular text-slate-500",
                                children: [
                                    modelTests.length,
                                    " attempts"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ModelTestView.tsx",
                                lineNumber: 595,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 593,
                        columnNumber: 9
                    }, this),
                    modelTests.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-8 text-center text-xs text-slate-500",
                        children: "Completed model test scores and accuracy logs will appear here."
                    }, void 0, false, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 601,
                        columnNumber: 11
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "overflow-x-auto",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                            className: "w-full text-left border-collapse",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        className: "border-b border-slate-200 text-xs text-slate-500 bg-slate-50",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-6 font-medium",
                                                children: "Test Session"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 609,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-4 font-medium text-right",
                                                children: "Right / Wrong"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 610,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-4 font-medium text-right",
                                                children: "Net Score"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 611,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-4 font-medium text-right",
                                                children: "Time"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 612,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-6 font-medium text-right",
                                                children: "Remove"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ModelTestView.tsx",
                                                lineNumber: 613,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                        lineNumber: 608,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 607,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                    className: "divide-y divide-slate-200 text-sm",
                                    children: modelTests.map((mt)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            className: "hover:bg-slate-50",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-6",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "font-medium text-slate-900",
                                                            children: mt.title
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                                            lineNumber: 620,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-xs text-slate-500",
                                                            children: mt.createdAt ? mt.createdAt.toDate().toLocaleDateString() : 'Just now'
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                                            lineNumber: 621,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 619,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-4 text-right font-mono-tabular text-slate-700",
                                                    children: [
                                                        mt.correctCount,
                                                        " / ",
                                                        mt.wrongCount
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 627,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-800",
                                                    children: [
                                                        mt.score,
                                                        " / ",
                                                        mt.totalQuestions
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 630,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-4 text-right font-mono-tabular text-slate-500",
                                                    children: formatTimer(mt.durationSeconds)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 633,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-6 text-right",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        "aria-label": "Delete model test record",
                                                        onClick: ()=>user && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteModelTestResult"])(user.uid, mt.id),
                                                        className: "text-slate-400 hover:text-rose-600 p-1 cursor-pointer",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                            className: "w-3.5 h-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                                            lineNumber: 643,
                                                            columnNumber: 25
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/ModelTestView.tsx",
                                                        lineNumber: 637,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                                    lineNumber: 636,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, mt.id, true, {
                                            fileName: "[project]/src/components/ModelTestView.tsx",
                                            lineNumber: 618,
                                            columnNumber: 19
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ModelTestView.tsx",
                                    lineNumber: 616,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ModelTestView.tsx",
                            lineNumber: 606,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/ModelTestView.tsx",
                        lineNumber: 605,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ModelTestView.tsx",
                lineNumber: 592,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ModelTestView.tsx",
        lineNumber: 465,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/NotesView.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "NotesView",
    ()=>NotesView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-right.js [app-ssr] (ecmascript) <export default as ArrowRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pen$2d$line$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Edit3$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pen-line.js [app-ssr] (ecmascript) <export default as Edit3>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pin$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pin$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pin.js [app-ssr] (ecmascript) <export default as Pin>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-ssr] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/search.js [app-ssr] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
function NotesView({ notes, allQuestions, questionProgress, onNavigatePractice }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [activeTab, setActiveTab] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('notes');
    const [subjectFilter, setSubjectFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [searchQuery, setSearchQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    // Note Editor state
    const [editingNoteId, setEditingNoteId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(undefined);
    const [showEditor, setShowEditor] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [noteSubject, setNoteSubject] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('bangla');
    const [noteTitle, setNoteTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [noteContent, setNoteContent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [notePinned, setNotePinned] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [saving, setSaving] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [noteError, setNoteError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const openNewNote = ()=>{
        setEditingNoteId(undefined);
        setNoteSubject('bangla');
        setNoteTitle('');
        setNoteContent('');
        setNotePinned(false);
        setNoteError(null);
        setShowEditor(true);
    };
    const openEditNote = (note)=>{
        setEditingNoteId(note.id);
        setNoteSubject(note.subjectId);
        setNoteTitle(note.title);
        setNoteContent(note.content);
        setNotePinned(note.pinned);
        setNoteError(null);
        setShowEditor(true);
    };
    const handleSaveNote = async (e)=>{
        e.preventDefault();
        if (!user) return;
        setSaving(true);
        setNoteError(null);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveStudyNote"])(user.uid, {
                id: editingNoteId,
                subjectId: noteSubject,
                title: noteTitle,
                content: noteContent,
                pinned: notePinned
            });
            setShowEditor(false);
            setEditingNoteId(undefined);
        } catch (err) {
            setNoteError(err instanceof Error ? err.message : 'Could not save study note.');
        } finally{
            setSaving(false);
        }
    };
    const filteredNotes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const q = searchQuery.trim().toLowerCase();
        return [
            ...notes
        ].filter((n)=>{
            if (subjectFilter !== 'all' && n.subjectId !== subjectFilter) return false;
            if (q) {
                const hay = `${n.title} ${n.content}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        }).sort((a, b)=>Number(b.pinned) - Number(a.pinned));
    }, [
        notes,
        subjectFilter,
        searchQuery
    ]);
    const mistakeQuestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return allQuestions.filter((q)=>{
            const prog = questionProgress[q.id];
            if (!prog?.lastWrong) return false;
            if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
            return true;
        });
    }, [
        allQuestions,
        questionProgress,
        subjectFilter
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "font-display text-2xl font-bold text-slate-900",
                                children: "Revision Notes & Mistake Vault"
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 124,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-slate-600 mt-1",
                                children: "Store concise BCS mnemonics, constitutional notes, and review every missed MCQ."
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 127,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 123,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: openNewNote,
                        className: "inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                className: "w-4 h-4"
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 137,
                                columnNumber: 11
                            }, this),
                            "New Study Note"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 132,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/NotesView.tsx",
                lineNumber: 122,
                columnNumber: 7
            }, this),
            showEditor && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                onSubmit: handleSaveNote,
                className: "bg-white border border-slate-200 rounded-xl p-6 space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-base font-semibold text-slate-900",
                                children: editingNoteId ? 'Edit Revision Note' : 'Create Revision Note'
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 149,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setShowEditor(false),
                                className: "text-xs text-slate-500 hover:text-slate-800 cursor-pointer",
                                children: "Cancel"
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 152,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 148,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Subject"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 163,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: noteSubject,
                                        onChange: (e)=>setNoteSubject(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: s.id,
                                                children: [
                                                    s.nameBn,
                                                    " (",
                                                    s.nameEn,
                                                    ")"
                                                ]
                                            }, s.id, true, {
                                                fileName: "[project]/src/components/NotesView.tsx",
                                                lineNumber: 170,
                                                columnNumber: 19
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 164,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 162,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block sm:col-span-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Title"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 178,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        required: true,
                                        value: noteTitle,
                                        onChange: (e)=>setNoteTitle(e.target.value),
                                        placeholder: "e.g. Important Constitutional Amendments (1st to 17th)",
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 179,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 177,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 161,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-xs font-medium text-slate-600",
                                children: "Note Content"
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 191,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                required: true,
                                rows: 6,
                                value: noteContent,
                                onChange: (e)=>setNoteContent(e.target.value),
                                placeholder: "Write bullet points, dates, formulas, or Bangla grammar rules...",
                                className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 leading-relaxed"
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 192,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 190,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between pt-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "checkbox",
                                        checked: notePinned,
                                        onChange: (e)=>setNotePinned(e.target.checked),
                                        className: "rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 204,
                                        columnNumber: 15
                                    }, this),
                                    "Pin this note to top"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 203,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "submit",
                                disabled: saving,
                                className: "px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer",
                                children: saving ? 'Saving...' : 'Save Note'
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 213,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 202,
                        columnNumber: 11
                    }, this),
                    noteError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-rose-700",
                        children: noteError
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 222,
                        columnNumber: 25
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/NotesView.tsx",
                lineNumber: 144,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-1 p-1 bg-slate-100 rounded-lg",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setActiveTab('notes'),
                                        className: `px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${activeTab === 'notes' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`,
                                        children: [
                                            "Personal Notes (",
                                            notes.length,
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 230,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setActiveTab('mistakes'),
                                        className: `px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${activeTab === 'mistakes' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`,
                                        children: [
                                            "Mistake Vault (",
                                            mistakeQuestions.length,
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 241,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 229,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                value: subjectFilter,
                                onChange: (e)=>setSubjectFilter(e.target.value),
                                className: "px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "all",
                                        children: "All Subjects"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 259,
                                        columnNumber: 13
                                    }, this),
                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: s.id,
                                            children: s.nameBn
                                        }, s.id, false, {
                                            fileName: "[project]/src/components/NotesView.tsx",
                                            lineNumber: 261,
                                            columnNumber: 15
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 254,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 228,
                        columnNumber: 9
                    }, this),
                    activeTab === 'notes' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "relative min-w-[240px]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {
                                className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 270,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "search",
                                value: searchQuery,
                                onChange: (e)=>setSearchQuery(e.target.value),
                                placeholder: "Search notes...",
                                className: "w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                            }, void 0, false, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 271,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 269,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/NotesView.tsx",
                lineNumber: 227,
                columnNumber: 7
            }, this),
            activeTab === 'notes' ? filteredNotes.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-10 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm font-medium text-slate-900",
                        children: "No revision notes yet"
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 286,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-slate-500 mt-1",
                        children: "Capture high-yield Bangla literature facts, English idioms, or math shortcuts here."
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 287,
                        columnNumber: 13
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/NotesView.tsx",
                lineNumber: 285,
                columnNumber: 11
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 md:grid-cols-2 gap-5",
                children: filteredNotes.map((note)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                        className: "bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-start justify-between gap-3 mb-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-slate-500",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][note.subjectId]?.nameBn
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/NotesView.tsx",
                                                    lineNumber: 301,
                                                    columnNumber: 23
                                                }, this),
                                                note.pinned && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "mx-2",
                                                            "aria-hidden": "true",
                                                            children: "·"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/NotesView.tsx",
                                                            lineNumber: 304,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-emerald-800 font-medium",
                                                            children: "Pinned"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/NotesView.tsx",
                                                            lineNumber: 305,
                                                            columnNumber: 27
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/NotesView.tsx",
                                                    lineNumber: 303,
                                                    columnNumber: 25
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/NotesView.tsx",
                                            lineNumber: 300,
                                            columnNumber: 21
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-1 shrink-0",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    "aria-label": "Pin note",
                                                    onClick: ()=>user && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toggleStudyNotePin"])(user.uid, note.id, !note.pinned),
                                                    className: `p-1.5 rounded-md cursor-pointer ${note.pinned ? 'text-emerald-800 bg-emerald-50' : 'text-slate-400 hover:text-slate-700'}`,
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pin$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pin$3e$__["Pin"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/NotesView.tsx",
                                                        lineNumber: 320,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/NotesView.tsx",
                                                    lineNumber: 310,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    "aria-label": "Edit note",
                                                    onClick: ()=>openEditNote(note),
                                                    className: "p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pen$2d$line$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Edit3$3e$__["Edit3"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/NotesView.tsx",
                                                        lineNumber: 328,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/NotesView.tsx",
                                                    lineNumber: 322,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    "aria-label": "Delete note",
                                                    onClick: ()=>user && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteStudyNote"])(user.uid, note.id),
                                                    className: "p-1.5 text-slate-400 hover:text-rose-600 rounded-md cursor-pointer",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/NotesView.tsx",
                                                        lineNumber: 336,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/NotesView.tsx",
                                                    lineNumber: 330,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/NotesView.tsx",
                                            lineNumber: 309,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/NotesView.tsx",
                                    lineNumber: 299,
                                    columnNumber: 19
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-base font-semibold text-slate-900 mb-2",
                                    children: note.title
                                }, void 0, false, {
                                    fileName: "[project]/src/components/NotesView.tsx",
                                    lineNumber: 340,
                                    columnNumber: 19
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-sm text-slate-600 whitespace-pre-line leading-relaxed",
                                    children: note.content
                                }, void 0, false, {
                                    fileName: "[project]/src/components/NotesView.tsx",
                                    lineNumber: 341,
                                    columnNumber: 19
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/NotesView.tsx",
                            lineNumber: 298,
                            columnNumber: 17
                        }, this)
                    }, note.id, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 294,
                        columnNumber: 15
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/components/NotesView.tsx",
                lineNumber: 292,
                columnNumber: 11
            }, this) : mistakeQuestions.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-10 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm font-medium text-slate-900",
                        children: "Your Mistake Vault is clear"
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 351,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-slate-500 mt-1",
                        children: "Any MCQ you answer incorrectly during Practice or Model Tests will appear here for focused revision."
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 352,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/NotesView.tsx",
                lineNumber: 350,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex justify-end",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>onNavigatePractice('practice', subjectFilter, 'mistakes'),
                            className: "inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "Practice Mistake Queue"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/NotesView.tsx",
                                    lineNumber: 365,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                    className: "w-3.5 h-3.5"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/NotesView.tsx",
                                    lineNumber: 366,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/NotesView.tsx",
                            lineNumber: 360,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 359,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white border border-slate-200 rounded-xl divide-y divide-slate-200",
                        children: mistakeQuestions.map((q)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "p-5 space-y-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs text-slate-500",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][q.subjectId]?.nameBn
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/NotesView.tsx",
                                                lineNumber: 373,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mx-2",
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/NotesView.tsx",
                                                lineNumber: 374,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-mono-tabular",
                                                children: [
                                                    questionProgress[q.id]?.correctCount ?? 0,
                                                    "/",
                                                    questionProgress[q.id]?.attempts ?? 0,
                                                    " attempts right"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/NotesView.tsx",
                                                lineNumber: 375,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 372,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                        className: "text-sm font-semibold text-slate-900",
                                        children: q.question
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 380,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-emerald-900",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-semibold",
                                                children: "Correct Answer:"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/NotesView.tsx",
                                                lineNumber: 382,
                                                columnNumber: 19
                                            }, this),
                                            ' ',
                                            q.options[q.correctIndex]
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 381,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-slate-600 leading-relaxed",
                                        children: q.explanation
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/NotesView.tsx",
                                        lineNumber: 385,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, q.id, true, {
                                fileName: "[project]/src/components/NotesView.tsx",
                                lineNumber: 371,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotesView.tsx",
                        lineNumber: 369,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/NotesView.tsx",
                lineNumber: 358,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/NotesView.tsx",
        lineNumber: 121,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/OverviewView.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "OverviewView",
    ()=>OverviewView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckSquare$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/square-check-big.js [app-ssr] (ecmascript) <export default as CheckSquare>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-ssr] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$settings$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Settings$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/settings.js [app-ssr] (ecmascript) <export default as Settings>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Square$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/square.js [app-ssr] (ecmascript) <export default as Square>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-up-right.js [app-ssr] (ecmascript) <export default as ArrowUpRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
function OverviewView({ syllabusProgress, questionProgress, modelTests, tasks, sessions, onNavigate }) {
    const { user, profile, updateProfileSettings } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [newTaskTitle, setNewTaskTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [newTaskSubject, setNewTaskSubject] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('bangla');
    const [taskBusy, setTaskBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [taskError, setTaskError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [editingGoal, setEditingGoal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [goalDisplayName, setGoalDisplayName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(profile?.displayName ?? '');
    const [goalTargetBcs, setGoalTargetBcs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(profile?.targetBcs ?? '47th BCS');
    const [goalMinutes, setGoalMinutes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(String(profile?.dailyGoalMinutes ?? 240));
    const [goalExamDate, setGoalExamDate] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(profile?.examDate ?? '');
    const [savingGoal, setSavingGoal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [goalError, setGoalError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const openGoalEditor = ()=>{
        setGoalDisplayName(profile?.displayName ?? '');
        setGoalTargetBcs(profile?.targetBcs ?? '47th BCS');
        setGoalMinutes(String(profile?.dailyGoalMinutes ?? 240));
        setGoalExamDate(profile?.examDate ?? '');
        setGoalError(null);
        setEditingGoal(true);
    };
    const handleSaveGoals = async (e)=>{
        e.preventDefault();
        setSavingGoal(true);
        setGoalError(null);
        try {
            await updateProfileSettings({
                displayName: goalDisplayName,
                targetBcs: goalTargetBcs,
                dailyGoalMinutes: Number(goalMinutes) || 240,
                examDate: goalExamDate
            });
            setEditingGoal(false);
        } catch (err) {
            setGoalError(err instanceof Error ? err.message : 'Could not update profile.');
        } finally{
            setSavingGoal(false);
        }
    };
    const stats = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const totalTopics = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SYLLABUS_TOPICS"].length;
        const masteredTopics = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SYLLABUS_TOPICS"].filter((t)=>{
            const st = syllabusProgress[t.id]?.status;
            return st === 'mastered' || st === 'revised';
        }).length;
        const syllabusPct = totalTopics > 0 ? Math.round(masteredTopics / totalTopics * 100) : 0;
        let totalAttempts = 0;
        let totalCorrect = 0;
        let mistakeCount = 0;
        Object.values(questionProgress).forEach((qp)=>{
            totalAttempts += qp.attempts;
            totalCorrect += qp.correctCount;
            if (qp.lastWrong) mistakeCount += 1;
        });
        const accuracyPct = totalAttempts > 0 ? Math.round(totalCorrect / totalAttempts * 100) : 0;
        const todayStr = new Date().toISOString().slice(0, 10);
        const todayMinutes = sessions.reduce((acc, ses)=>{
            if (!ses.createdAt) return acc;
            const d = ses.createdAt.toDate().toISOString().slice(0, 10);
            return d === todayStr ? acc + ses.minutes : acc;
        }, 0);
        let daysRemaining = null;
        if (profile?.examDate) {
            const targetMs = new Date(`${profile.examDate}T00:00:00`).getTime();
            if (!Number.isNaN(targetMs)) {
                const nowMs = new Date().setHours(0, 0, 0, 0);
                daysRemaining = Math.ceil((targetMs - nowMs) / (1000 * 60 * 60 * 24));
            }
        }
        return {
            totalTopics,
            masteredTopics,
            syllabusPct,
            totalAttempts,
            accuracyPct,
            mistakeCount,
            todayMinutes,
            daysRemaining
        };
    }, [
        syllabusProgress,
        questionProgress,
        sessions,
        profile?.examDate
    ]);
    const handleAddTask = async (e)=>{
        e.preventDefault();
        if (!user || !newTaskTitle.trim()) return;
        setTaskBusy(true);
        setTaskError(null);
        try {
            const todayStr = new Date().toISOString().slice(0, 10);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createStudyTask"])(user.uid, {
                subjectId: newTaskSubject,
                title: newTaskTitle,
                dueDate: todayStr
            });
            setNewTaskTitle('');
        } catch (err) {
            setTaskError(err instanceof Error ? err.message : 'Failed to save task.');
        } finally{
            setTaskBusy(false);
        }
    };
    const dailyGoal = profile?.dailyGoalMinutes ?? 240;
    const dailyProgressPct = Math.min(100, Math.round(stats.todayMinutes / dailyGoal * 100));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-xs text-slate-500",
                                children: [
                                    profile?.targetBcs ?? '47th BCS',
                                    stats.daysRemaining !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mx-2",
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 163,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "tabular-nums",
                                                children: stats.daysRemaining >= 0 ? `${stats.daysRemaining} days to target exam` : 'Exam date passed'
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 164,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 162,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 159,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "font-display text-2xl font-bold text-slate-900 mt-1",
                                children: [
                                    "Welcome back, ",
                                    profile?.displayName ?? 'Aspirant'
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 172,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 158,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: openGoalEditor,
                        className: "inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$settings$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Settings$3e$__["Settings"], {
                                className: "w-3.5 h-3.5"
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 182,
                                columnNumber: 11
                            }, this),
                            "Edit Target & Goal"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 177,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/OverviewView.tsx",
                lineNumber: 157,
                columnNumber: 7
            }, this),
            editingGoal && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                onSubmit: handleSaveGoals,
                className: "bg-white border border-slate-200 rounded-xl p-6 space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-sm font-semibold text-slate-900",
                                children: "Personal BCS Target Settings"
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 194,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setEditingGoal(false),
                                className: "text-xs text-slate-500 hover:text-slate-800 cursor-pointer",
                                children: "Cancel"
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 197,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 193,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Your Name"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 207,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        required: true,
                                        value: goalDisplayName,
                                        onChange: (e)=>setGoalDisplayName(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 208,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 206,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Target BCS Cycle"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 217,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        required: true,
                                        value: goalTargetBcs,
                                        onChange: (e)=>setGoalTargetBcs(e.target.value),
                                        placeholder: "e.g. 47th BCS",
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 218,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 216,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Daily Goal (minutes)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 228,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "number",
                                        min: 15,
                                        max: 960,
                                        required: true,
                                        value: goalMinutes,
                                        onChange: (e)=>setGoalMinutes(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 229,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 227,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Target Exam Date"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 240,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "date",
                                        value: goalExamDate,
                                        onChange: (e)=>setGoalExamDate(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 241,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 239,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 205,
                        columnNumber: 11
                    }, this),
                    goalError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-rose-700",
                        children: goalError
                    }, void 0, false, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 249,
                        columnNumber: 25
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex justify-end",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "submit",
                            disabled: savingGoal,
                            className: "px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer",
                            children: savingGoal ? 'Saving...' : 'Save Settings'
                        }, void 0, false, {
                            fileName: "[project]/src/components/OverviewView.tsx",
                            lineNumber: 251,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 250,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/OverviewView.tsx",
                lineNumber: 189,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white border border-slate-200 rounded-xl p-5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-xs text-slate-500",
                                children: "Syllabus Revised / Mastered"
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 265,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-2 flex items-baseline justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-2xl font-semibold text-slate-900",
                                        children: [
                                            stats.syllabusPct,
                                            "%"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 267,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-xs text-slate-500",
                                        children: [
                                            stats.masteredTopics,
                                            " / ",
                                            stats.totalTopics,
                                            " topics"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 270,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 266,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "h-full bg-emerald-700 transition-all",
                                    style: {
                                        width: `${stats.syllabusPct}%`
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/src/components/OverviewView.tsx",
                                    lineNumber: 275,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 274,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 264,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white border border-slate-200 rounded-xl p-5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-xs text-slate-500",
                                children: "Practice Accuracy"
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 283,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-2 flex items-baseline justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-2xl font-semibold text-slate-900",
                                        children: [
                                            stats.accuracyPct,
                                            "%"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 285,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-xs text-slate-500",
                                        children: [
                                            stats.totalAttempts,
                                            " attempts"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 288,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 284,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-3 text-xs text-slate-500 tabular-nums",
                                children: [
                                    stats.mistakeCount,
                                    " questions queued in Mistake Vault"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 292,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 282,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white border border-slate-200 rounded-xl p-5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-xs text-slate-500",
                                children: "Today's Focus Study"
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 298,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-2 flex items-baseline justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-2xl font-semibold text-slate-900",
                                        children: [
                                            stats.todayMinutes,
                                            "m"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 300,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-xs text-slate-500",
                                        children: [
                                            "Goal ",
                                            dailyGoal,
                                            "m"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 303,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 299,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "h-full bg-emerald-700 transition-all",
                                    style: {
                                        width: `${dailyProgressPct}%`
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/src/components/OverviewView.tsx",
                                    lineNumber: 308,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 307,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 297,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white border border-slate-200 rounded-xl p-5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-xs text-slate-500",
                                children: "Model Tests Completed"
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 316,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-2 flex items-baseline justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-2xl font-semibold text-slate-900",
                                        children: modelTests.length
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 318,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono-tabular text-xs text-slate-500",
                                        children: modelTests[0] ? `Last: ${modelTests[0].score} pts` : 'No tests yet'
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 321,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 317,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>onNavigate('model-test'),
                                className: "mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-900 cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Launch timed test"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 330,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
                                        className: "w-3.5 h-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 331,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 325,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 315,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/OverviewView.tsx",
                lineNumber: 263,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "px-6 py-4 border-b border-slate-200 flex items-center justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                className: "text-sm font-semibold text-slate-900",
                                                children: "Subject Readiness (200 Marks)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 342,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-slate-500 mt-0.5",
                                                children: "Click any subject to drill MCQs or update syllabus mastery."
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 345,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 341,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>onNavigate('syllabus'),
                                        className: "text-xs font-medium text-emerald-800 hover:underline whitespace-nowrap cursor-pointer",
                                        children: "Full Syllabus"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 349,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 340,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "overflow-x-auto",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                    className: "w-full text-left border-collapse",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                className: "border-b border-slate-200 text-xs text-slate-500 bg-slate-50",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "py-2.5 px-6 font-medium",
                                                        children: "Subject"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 362,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "py-2.5 px-4 font-medium text-right",
                                                        children: "Marks"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 363,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "py-2.5 px-4 font-medium text-right",
                                                        children: "Topics"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 364,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "py-2.5 px-4 font-medium text-right",
                                                        children: "Accuracy"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 365,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "py-2.5 px-6 font-medium text-right",
                                                        children: "Action"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 366,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 361,
                                                columnNumber: 17
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/OverviewView.tsx",
                                            lineNumber: 360,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                            className: "divide-y divide-slate-200 text-sm",
                                            children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((sub)=>{
                                                const subTopics = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SYLLABUS_TOPICS"].filter((t)=>t.subjectId === sub.id);
                                                const subDone = subTopics.filter((t)=>{
                                                    const st = syllabusProgress[t.id]?.status;
                                                    return st === 'mastered' || st === 'revised';
                                                }).length;
                                                const subQProgress = Object.values(questionProgress).filter((q)=>q.subjectId === sub.id);
                                                const subAttempts = subQProgress.reduce((a, b)=>a + b.attempts, 0);
                                                const subCorrect = subQProgress.reduce((a, b)=>a + b.correctCount, 0);
                                                const subAcc = subAttempts > 0 ? `${Math.round(subCorrect / subAttempts * 100)}%` : '—';
                                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                    className: "hover:bg-slate-50 transition-colors",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "py-3 px-6",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "font-medium text-slate-900",
                                                                    children: sub.nameBn
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/OverviewView.tsx",
                                                                    lineNumber: 390,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "text-xs text-slate-500",
                                                                    children: sub.nameEn
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/OverviewView.tsx",
                                                                    lineNumber: 391,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/OverviewView.tsx",
                                                            lineNumber: 389,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "py-3 px-4 text-right font-mono-tabular text-slate-700",
                                                            children: sub.marks
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/OverviewView.tsx",
                                                            lineNumber: 393,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "py-3 px-4 text-right font-mono-tabular text-slate-700",
                                                            children: [
                                                                subDone,
                                                                "/",
                                                                subTopics.length
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/OverviewView.tsx",
                                                            lineNumber: 396,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "py-3 px-4 text-right font-mono-tabular text-slate-700",
                                                            children: subAcc
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/OverviewView.tsx",
                                                            lineNumber: 399,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "py-3 px-6 text-right",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                onClick: ()=>onNavigate('practice', sub.id),
                                                                className: "text-xs font-medium text-emerald-800 hover:text-emerald-950 whitespace-nowrap cursor-pointer",
                                                                children: "Practice"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                                lineNumber: 403,
                                                                columnNumber: 25
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/OverviewView.tsx",
                                                            lineNumber: 402,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, sub.id, true, {
                                                    fileName: "[project]/src/components/OverviewView.tsx",
                                                    lineNumber: 388,
                                                    columnNumber: 21
                                                }, this);
                                            })
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/OverviewView.tsx",
                                            lineNumber: 369,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/OverviewView.tsx",
                                    lineNumber: 359,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 358,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 339,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-4 bg-white border border-slate-200 rounded-xl flex flex-col",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "px-6 py-4 border-b border-slate-200",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-semibold text-slate-900",
                                        children: "Daily Study Checklist"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 422,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-slate-500 mt-0.5",
                                        children: "Plan today's chapters and revisions."
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 423,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 421,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                onSubmit: handleAddTask,
                                className: "p-4 border-b border-slate-200 space-y-2.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        value: newTaskTitle,
                                        onChange: (e)=>setNewTaskTitle(e.target.value),
                                        placeholder: "e.g. Revise Articles 26–47 of Constitution",
                                        className: "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 429,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                value: newTaskSubject,
                                                onChange: (e)=>setNewTaskSubject(e.target.value),
                                                className: "flex-1 px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: s.id,
                                                        children: [
                                                            s.shortCode,
                                                            " · ",
                                                            s.nameEn
                                                        ]
                                                    }, s.id, true, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 443,
                                                        columnNumber: 19
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 437,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "submit",
                                                disabled: taskBusy || !newTaskTitle.trim(),
                                                className: "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 453,
                                                        columnNumber: 17
                                                    }, this),
                                                    "Add"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 448,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 436,
                                        columnNumber: 13
                                    }, this),
                                    taskError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-rose-700",
                                        children: taskError
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 457,
                                        columnNumber: 27
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 428,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex-1 divide-y divide-slate-200 max-h-[420px] overflow-y-auto",
                                children: tasks.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "p-6 text-center text-xs text-slate-500",
                                    children: "No study tasks yet. Add your first target above to organize today's study block."
                                }, void 0, false, {
                                    fileName: "[project]/src/components/OverviewView.tsx",
                                    lineNumber: 462,
                                    columnNumber: 15
                                }, this) : tasks.map((task)=>{
                                    const subject = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][task.subjectId];
                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "px-4 py-3 flex items-start justify-between gap-3 hover:bg-slate-50",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>user && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toggleStudyTask"])(user.uid, task.id, !task.completed),
                                                className: "flex items-start gap-2.5 text-left flex-1 cursor-pointer",
                                                children: [
                                                    task.completed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckSquare$3e$__["CheckSquare"], {
                                                        className: "w-4 h-4 text-emerald-700 mt-0.5 shrink-0"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 479,
                                                        columnNumber: 25
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Square$3e$__["Square"], {
                                                        className: "w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 481,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: `text-sm leading-snug ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'}`,
                                                                children: task.title
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                                lineNumber: 484,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "text-xs text-slate-500 mt-0.5",
                                                                children: [
                                                                    subject?.shortCode ?? task.subjectId,
                                                                    task.dueDate ? ` · ${task.dueDate}` : ''
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                                lineNumber: 491,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/OverviewView.tsx",
                                                        lineNumber: 483,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 473,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "aria-label": "Delete task",
                                                onClick: ()=>user && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteStudyTask"])(user.uid, task.id),
                                                className: "text-slate-400 hover:text-rose-600 p-1 cursor-pointer",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                    className: "w-3.5 h-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/OverviewView.tsx",
                                                    lineNumber: 503,
                                                    columnNumber: 23
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/OverviewView.tsx",
                                                lineNumber: 497,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, task.id, true, {
                                        fileName: "[project]/src/components/OverviewView.tsx",
                                        lineNumber: 469,
                                        columnNumber: 19
                                    }, this);
                                })
                            }, void 0, false, {
                                fileName: "[project]/src/components/OverviewView.tsx",
                                lineNumber: 460,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/OverviewView.tsx",
                        lineNumber: 420,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/OverviewView.tsx",
                lineNumber: 337,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/OverviewView.tsx",
        lineNumber: 155,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/PracticeView.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PracticeView",
    ()=>PracticeView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bookmark$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Bookmark$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/bookmark.js [app-ssr] (ecmascript) <export default as Bookmark>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-ssr] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-left.js [app-ssr] (ecmascript) <export default as ChevronLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-right.js [app-ssr] (ecmascript) <export default as ChevronRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-ssr] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-x.js [app-ssr] (ecmascript) <export default as XCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
const OPTION_LABELS = [
    'ক',
    'খ',
    'গ',
    'ঘ'
];
function PracticeView({ allQuestions, questionProgress, initialSubject = 'all', initialMode = 'all' }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [subjectFilter, setSubjectFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialSubject);
    const [batchFilter, setBatchFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [bankFilter, setBankFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialMode);
    const [currentIndex, setCurrentIndex] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [selectedOption, setSelectedOption] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [savingAttempt, setSavingAttempt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Add Custom Question Modal state
    const [showAddForm, setShowAddForm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [cSubject, setCSubject] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('bangla');
    const [cQuestion, setCQuestion] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cOpt0, setCOpt0] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cOpt1, setCOpt1] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cOpt2, setCOpt2] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cOpt3, setCOpt3] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cCorrect, setCCorrect] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [cExplanation, setCExplanation] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cSource, setCSource] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('Personal Digest Note');
    const [formBusy, setFormBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [formError, setFormError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setSubjectFilter(initialSubject);
    }, [
        initialSubject
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setBankFilter(initialMode);
    }, [
        initialMode
    ]);
    const filteredQuestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return allQuestions.filter((q)=>{
            if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
            if (batchFilter !== 'all' && q.batchGroup !== batchFilter) return false;
            const prog = questionProgress[q.id];
            if (bankFilter === 'bookmarked' && !prog?.bookmarked) return false;
            if (bankFilter === 'mistakes' && !prog?.lastWrong) return false;
            if (bankFilter === 'custom' && !q.isCustom) return false;
            return true;
        });
    }, [
        allQuestions,
        subjectFilter,
        batchFilter,
        bankFilter,
        questionProgress
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setCurrentIndex(0);
        setSelectedOption(null);
    }, [
        subjectFilter,
        batchFilter,
        bankFilter
    ]);
    const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
    const activeQuestion = filteredQuestions[safeIndex];
    const activeProgress = activeQuestion ? questionProgress[activeQuestion.id] : undefined;
    const handleSelectOption = async (optionIdx)=>{
        if (!user || !activeQuestion || selectedOption !== null || savingAttempt) return;
        setSelectedOption(optionIdx);
        setSavingAttempt(true);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["recordQuestionAttempt"])(user.uid, activeQuestion.id, activeQuestion.subjectId, optionIdx === activeQuestion.correctIndex, activeProgress);
        } finally{
            setSavingAttempt(false);
        }
    };
    const handleBookmark = async ()=>{
        if (!user || !activeQuestion) return;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toggleQuestionBookmark"])(user.uid, activeQuestion.id, activeQuestion.subjectId, !(activeProgress?.bookmarked ?? false), activeProgress);
    };
    const handleNext = ()=>{
        if (safeIndex < filteredQuestions.length - 1) {
            setCurrentIndex(safeIndex + 1);
            setSelectedOption(null);
        }
    };
    const handlePrev = ()=>{
        if (safeIndex > 0) {
            setCurrentIndex(safeIndex - 1);
            setSelectedOption(null);
        }
    };
    const handleCreateQuestion = async (e)=>{
        e.preventDefault();
        if (!user) return;
        setFormBusy(true);
        setFormError(null);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createCustomQuestion"])(user.uid, {
                subjectId: cSubject,
                question: cQuestion,
                options: [
                    cOpt0,
                    cOpt1,
                    cOpt2,
                    cOpt3
                ],
                correctIndex: cCorrect,
                explanation: cExplanation,
                source: cSource
            });
            setCQuestion('');
            setCOpt0('');
            setCOpt1('');
            setCOpt2('');
            setCOpt3('');
            setCExplanation('');
            setShowAddForm(false);
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Could not save custom MCQ.');
        } finally{
            setFormBusy(false);
        }
    };
    const handleDeleteCustom = async (questionId)=>{
        if (!user) return;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteCustomQuestion"])(user.uid, questionId);
        setSelectedOption(null);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "font-display text-2xl font-bold text-slate-900",
                                children: "BCS MCQ Practice Bank"
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 176,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-slate-600 mt-1",
                                children: "Practice subject-wise questions, review mistakes, or save your own MCQs."
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 179,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 175,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: ()=>setShowAddForm((prev)=>!prev),
                        className: "inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                className: "w-4 h-4"
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 189,
                                columnNumber: 11
                            }, this),
                            showAddForm ? 'Close Form' : 'Add Custom MCQ'
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 184,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/PracticeView.tsx",
                lineNumber: 174,
                columnNumber: 7
            }, this),
            showAddForm && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                onSubmit: handleCreateQuestion,
                className: "bg-white border border-slate-200 rounded-xl p-6 space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: "text-base font-semibold text-slate-900",
                        children: "Save Personal MCQ to Your Bank"
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 200,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Subject"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 205,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: cSubject,
                                        onChange: (e)=>setCSubject(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: s.id,
                                                children: [
                                                    s.nameBn,
                                                    " (",
                                                    s.nameEn,
                                                    ")"
                                                ]
                                            }, s.id, true, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 212,
                                                columnNumber: 19
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 206,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 204,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Source Reference"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 220,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        value: cSource,
                                        onChange: (e)=>setCSource(e.target.value),
                                        placeholder: "e.g. 44th BCS / MP3 Digest",
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 221,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 219,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 203,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-xs font-medium text-slate-600",
                                children: "Question Text"
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 232,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                required: true,
                                rows: 2,
                                value: cQuestion,
                                onChange: (e)=>setCQuestion(e.target.value),
                                placeholder: "Write the MCQ question in Bangla or English...",
                                className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 233,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 231,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
                        children: [
                            {
                                val: cOpt0,
                                set: setCOpt0,
                                label: 'Option ক (A)'
                            },
                            {
                                val: cOpt1,
                                set: setCOpt1,
                                label: 'Option খ (B)'
                            },
                            {
                                val: cOpt2,
                                set: setCOpt2,
                                label: 'Option গ (C)'
                            },
                            {
                                val: cOpt3,
                                set: setCOpt3,
                                label: 'Option ঘ (D)'
                            }
                        ].map((opt, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: opt.label
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 251,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        required: true,
                                        value: opt.val,
                                        onChange: (e)=>opt.set(e.target.value),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 252,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "sr-only",
                                        children: [
                                            "Index ",
                                            idx
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 259,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, opt.label, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 250,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 243,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Correct Answer"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 266,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: cCorrect,
                                        onChange: (e)=>setCCorrect(Number(e.target.value)),
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: 0,
                                                children: "Option ক (A)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 272,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: 1,
                                                children: "Option খ (B)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 273,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: 2,
                                                children: "Option গ (C)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 274,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: 3,
                                                children: "Option ঘ (D)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 275,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 267,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 265,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block sm:col-span-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-medium text-slate-600",
                                        children: "Explanation / Short Note"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 280,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        value: cExplanation,
                                        onChange: (e)=>setCExplanation(e.target.value),
                                        placeholder: "Key fact or mnemonic to remember...",
                                        className: "mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 283,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 279,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 264,
                        columnNumber: 11
                    }, this),
                    formError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-rose-700",
                        children: formError
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 293,
                        columnNumber: 25
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex justify-end gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setShowAddForm(false),
                                className: "px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer",
                                children: "Cancel"
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 296,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "submit",
                                disabled: formBusy,
                                className: "px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer",
                                children: formBusy ? 'Saving...' : 'Save Question'
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 303,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 295,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/PracticeView.tsx",
                lineNumber: 196,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                value: subjectFilter,
                                onChange: (e)=>setSubjectFilter(e.target.value),
                                "aria-label": "Filter questions by subject",
                                className: "px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "all",
                                        children: "All Subjects"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 323,
                                        columnNumber: 13
                                    }, this),
                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: s.id,
                                            children: [
                                                s.nameBn,
                                                " (",
                                                s.marks,
                                                ")"
                                            ]
                                        }, s.id, true, {
                                            fileName: "[project]/src/components/PracticeView.tsx",
                                            lineNumber: 325,
                                            columnNumber: 15
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 317,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                value: batchFilter,
                                onChange: (e)=>setBatchFilter(e.target.value),
                                "aria-label": "Filter questions by BCS cycle",
                                className: "px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "all",
                                        children: "All Cycles (10th–50th BCS)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 337,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "45th-50th",
                                        children: "45th–50th BCS (Latest & Updated)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 338,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "35th-44th",
                                        children: "35th–44th BCS (New Syllabus)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 339,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "10th-34th",
                                        children: "10th–34th BCS (Classic Archive)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 340,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 331,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto",
                                children: [
                                    {
                                        id: 'all',
                                        label: 'All Questions'
                                    },
                                    {
                                        id: 'bookmarked',
                                        label: 'Bookmarked'
                                    },
                                    {
                                        id: 'mistakes',
                                        label: 'Mistakes'
                                    },
                                    {
                                        id: 'custom',
                                        label: 'My Bank'
                                    }
                                ].map((tab)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setBankFilter(tab.id),
                                        className: `px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${bankFilter === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`,
                                        children: tab.label
                                    }, tab.id, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 352,
                                        columnNumber: 15
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 343,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 316,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-xs font-mono-tabular text-slate-500",
                        children: filteredQuestions.length > 0 ? `Question ${safeIndex + 1} of ${filteredQuestions.length}` : '0 questions'
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 368,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/PracticeView.tsx",
                lineNumber: 315,
                columnNumber: 7
            }, this),
            !activeQuestion ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-10 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm font-medium text-slate-900",
                        children: "No questions found in this filter"
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 378,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-slate-500 mt-1",
                        children: "Switch to All Questions or add your own custom MCQ above."
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 381,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/PracticeView.tsx",
                lineNumber: 377,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start justify-between gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-xs text-slate-500",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][activeQuestion.subjectId]?.nameBn
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 390,
                                        columnNumber: 15
                                    }, this),
                                    activeQuestion.bcsBatch && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mx-2",
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 393,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-medium text-slate-700",
                                                children: activeQuestion.bcsBatch
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 394,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 392,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "mx-2",
                                        "aria-hidden": "true",
                                        children: "·"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 397,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: activeQuestion.source
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 398,
                                        columnNumber: 15
                                    }, this),
                                    activeProgress && activeProgress.attempts > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mx-2",
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 401,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-mono-tabular",
                                                children: [
                                                    activeProgress.correctCount,
                                                    "/",
                                                    activeProgress.attempts,
                                                    " right"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 402,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 400,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 389,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2 shrink-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: handleBookmark,
                                        "aria-label": "Bookmark question",
                                        className: `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${activeProgress?.bookmarked ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bookmark$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Bookmark$3e$__["Bookmark"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 420,
                                                columnNumber: 17
                                            }, this),
                                            activeProgress?.bookmarked ? 'Saved' : 'Save'
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 410,
                                        columnNumber: 15
                                    }, this),
                                    activeQuestion.isCustom && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>handleDeleteCustom(activeQuestion.id),
                                        "aria-label": "Delete custom question",
                                        className: "p-1.5 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-lg cursor-pointer",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                            className: "w-3.5 h-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/PracticeView.tsx",
                                            lineNumber: 430,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 424,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 409,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 388,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: "text-lg font-semibold text-slate-900 leading-relaxed",
                        children: activeQuestion.question
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 437,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-1 gap-3",
                        children: activeQuestion.options.map((opt, idx)=>{
                            const isSelected = selectedOption === idx;
                            const isCorrect = activeQuestion.correctIndex === idx;
                            const revealed = selectedOption !== null;
                            let styleClass = 'bg-white border-slate-200 text-slate-800 hover:border-emerald-600 hover:bg-emerald-50/40';
                            if (revealed) {
                                if (isCorrect) {
                                    styleClass = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                                } else if (isSelected && !isCorrect) {
                                    styleClass = 'bg-rose-50 border-rose-500 text-rose-950';
                                } else {
                                    styleClass = 'bg-slate-50 border-slate-200 text-slate-500';
                                }
                            }
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                disabled: revealed,
                                onClick: ()=>handleSelectOption(idx),
                                className: `w-full px-4 py-3.5 text-left text-sm border rounded-lg transition-colors flex items-center justify-between gap-4 cursor-pointer disabled:cursor-default ${styleClass}`,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-baseline gap-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-mono-tabular text-xs font-semibold text-slate-500",
                                                children: [
                                                    "(",
                                                    OPTION_LABELS[idx],
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 469,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "leading-relaxed",
                                                children: opt
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 472,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 468,
                                        columnNumber: 19
                                    }, this),
                                    revealed && isCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                className: "w-4 h-4"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 476,
                                                columnNumber: 23
                                            }, this),
                                            "Correct (+1)"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 475,
                                        columnNumber: 21
                                    }, this),
                                    revealed && isSelected && !isCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__["XCircle"], {
                                                className: "w-4 h-4"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/PracticeView.tsx",
                                                lineNumber: 482,
                                                columnNumber: 23
                                            }, this),
                                            "Wrong (-0.50)"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 481,
                                        columnNumber: 21
                                    }, this)
                                ]
                            }, idx, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 461,
                                columnNumber: 17
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 442,
                        columnNumber: 11
                    }, this),
                    selectedOption !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs font-semibold text-slate-700 mb-1",
                                        children: "Explanation & Context"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 495,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm text-slate-700 leading-relaxed",
                                        children: activeQuestion.explanation || 'No explanation provided for this custom question.'
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 498,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 494,
                                columnNumber: 15
                            }, this),
                            activeQuestion.updatedNote && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "pt-2.5 border-t border-slate-200",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs font-semibold text-emerald-800 mb-0.5",
                                        children: "Updated Answer Note"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 504,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-slate-700 leading-relaxed",
                                        children: activeQuestion.updatedNote
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 507,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 503,
                                columnNumber: 17
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 493,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-4 border-t border-slate-200 flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handlePrev,
                                disabled: safeIndex === 0,
                                className: "inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 523,
                                        columnNumber: 15
                                    }, this),
                                    "Previous"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 517,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handleNext,
                                disabled: safeIndex >= filteredQuestions.length - 1,
                                className: "inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 rounded-lg transition-colors cursor-pointer",
                                children: [
                                    "Next Question",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__["ChevronRight"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/PracticeView.tsx",
                                        lineNumber: 534,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/PracticeView.tsx",
                                lineNumber: 527,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/PracticeView.tsx",
                        lineNumber: 516,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/PracticeView.tsx",
                lineNumber: 386,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/PracticeView.tsx",
        lineNumber: 173,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/StudyLogView.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "StudyLogView",
    ()=>StudyLogView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pause$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pause$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pause.js [app-ssr] (ecmascript) <export default as Pause>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/play.js [app-ssr] (ecmascript) <export default as Play>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-ssr] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rotate-ccw.js [app-ssr] (ecmascript) <export default as RotateCcw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$save$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Save$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/save.js [app-ssr] (ecmascript) <export default as Save>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
function formatClock(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
function StudyLogView({ sessions }) {
    const { user, profile } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [timerPresetMinutes, setTimerPresetMinutes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(25);
    const [secondsLeft, setSecondsLeft] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(25 * 60);
    const [running, setRunning] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [timerSubject, setTimerSubject] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('bangla');
    const [timerNote, setTimerNote] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [savingTimer, setSavingTimer] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Manual Log form
    const [manualSubject, setManualSubject] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('english');
    const [manualMinutes, setManualMinutes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('45');
    const [manualNote, setManualNote] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [savingManual, setSavingManual] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [logError, setLogError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!running) return;
        const id = window.setInterval(()=>{
            setSecondsLeft((prev)=>{
                if (prev <= 1) {
                    setRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return ()=>window.clearInterval(id);
    }, [
        running
    ]);
    const selectPreset = (mins)=>{
        setRunning(false);
        setTimerPresetMinutes(mins);
        setSecondsLeft(mins * 60);
    };
    const elapsedMinutes = Math.max(1, Math.round((timerPresetMinutes * 60 - secondsLeft) / 60) || timerPresetMinutes);
    const handleSaveTimerSession = async ()=>{
        if (!user) return;
        setSavingTimer(true);
        setLogError(null);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["logStudySession"])(user.uid, {
                subjectId: timerSubject,
                minutes: elapsedMinutes,
                note: timerNote || `${timerPresetMinutes}-minute focus block`
            });
            setRunning(false);
            setSecondsLeft(timerPresetMinutes * 60);
            setTimerNote('');
        } catch (err) {
            setLogError(err instanceof Error ? err.message : 'Could not log study session.');
        } finally{
            setSavingTimer(false);
        }
    };
    const handleManualLog = async (e)=>{
        e.preventDefault();
        if (!user) return;
        setSavingManual(true);
        setLogError(null);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["logStudySession"])(user.uid, {
                subjectId: manualSubject,
                minutes: Number(manualMinutes) || 30,
                note: manualNote
            });
            setManualNote('');
        } catch (err) {
            setLogError(err instanceof Error ? err.message : 'Could not log manual session.');
        } finally{
            setSavingManual(false);
        }
    };
    const summary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const todayStr = new Date().toISOString().slice(0, 10);
        let todayMins = 0;
        let totalMins = 0;
        const bySubject = {};
        sessions.forEach((s)=>{
            totalMins += s.minutes;
            bySubject[s.subjectId] = (bySubject[s.subjectId] ?? 0) + s.minutes;
            if (s.createdAt && s.createdAt.toDate().toISOString().slice(0, 10) === todayStr) {
                todayMins += s.minutes;
            }
        });
        return {
            todayMins,
            totalMins,
            bySubject
        };
    }, [
        sessions
    ]);
    const dailyGoal = profile?.dailyGoalMinutes ?? 240;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "font-display text-2xl font-bold text-slate-900",
                        children: "Focus Timer & Study Log"
                    }, void 0, false, {
                        fileName: "[project]/src/components/StudyLogView.tsx",
                        lineNumber: 122,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-slate-600 mt-1",
                        children: "Time your deep study blocks and track cumulative hours per BCS subject."
                    }, void 0, false, {
                        fileName: "[project]/src/components/StudyLogView.tsx",
                        lineNumber: 125,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/StudyLogView.tsx",
                lineNumber: 121,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between gap-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-semibold text-slate-900",
                                        children: "Deep Study Timer"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 134,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-1 p-1 bg-slate-100 rounded-lg",
                                        children: [
                                            25,
                                            50,
                                            90
                                        ].map((m)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>selectPreset(m),
                                                className: `px-2.5 py-1 text-xs font-mono-tabular font-medium rounded-md transition-colors cursor-pointer ${timerPresetMinutes === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`,
                                                children: [
                                                    m,
                                                    "m"
                                                ]
                                            }, m, true, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 137,
                                                columnNumber: 17
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 135,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 133,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "py-6 border-y border-slate-200 text-center",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "font-mono-tabular text-5xl font-bold text-slate-900 tracking-tight",
                                        children: formatClock(secondsLeft)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 154,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-slate-500 mt-2",
                                        children: [
                                            "Today's Total: ",
                                            summary.todayMins,
                                            "m / ",
                                            dailyGoal,
                                            "m daily goal"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 157,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 153,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: timerSubject,
                                        onChange: (e)=>setTimerSubject(e.target.value),
                                        "aria-label": "Study timer subject",
                                        className: "px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: s.id,
                                                children: s.nameBn
                                            }, s.id, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 170,
                                                columnNumber: 17
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 163,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        value: timerNote,
                                        onChange: (e)=>setTimerNote(e.target.value),
                                        placeholder: "Topic covered (optional)",
                                        className: "px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 175,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 162,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center justify-between gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>setRunning((r)=>!r),
                                                className: "inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer",
                                                children: [
                                                    running ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pause$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pause$3e$__["Pause"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 191,
                                                        columnNumber: 28
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__["Play"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 191,
                                                        columnNumber: 64
                                                    }, this),
                                                    running ? 'Pause' : 'Start Timer'
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 186,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>selectPreset(timerPresetMinutes),
                                                className: "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 199,
                                                        columnNumber: 17
                                                    }, this),
                                                    "Reset"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 194,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 185,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        disabled: savingTimer,
                                        onClick: handleSaveTimerSession,
                                        className: "inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$save$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Save$3e$__["Save"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 210,
                                                columnNumber: 15
                                            }, this),
                                            savingTimer ? 'Logging...' : `Log ${elapsedMinutes}m`
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 204,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 184,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/StudyLogView.tsx",
                        lineNumber: 132,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-semibold text-slate-900",
                                        children: "Log Completed Study Session"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 219,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-slate-500 mt-0.5",
                                        children: "Already finished reading offline? Record your minutes directly."
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 220,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 218,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                onSubmit: handleManualLog,
                                className: "space-y-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                value: manualSubject,
                                                onChange: (e)=>setManualSubject(e.target.value),
                                                className: "sm:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: s.id,
                                                        children: [
                                                            s.nameBn,
                                                            " (",
                                                            s.nameEn,
                                                            ")"
                                                        ]
                                                    }, s.id, true, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 233,
                                                        columnNumber: 19
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 227,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "number",
                                                min: 1,
                                                max: 360,
                                                required: true,
                                                value: manualMinutes,
                                                onChange: (e)=>setManualMinutes(e.target.value),
                                                placeholder: "Minutes",
                                                className: "px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 238,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 226,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "text",
                                                value: manualNote,
                                                onChange: (e)=>setManualNote(e.target.value),
                                                placeholder: "e.g. Solved 43rd BCS Math & Mental Ability",
                                                className: "flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 251,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "submit",
                                                disabled: savingManual,
                                                className: "inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                                        className: "w-3.5 h-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 263,
                                                        columnNumber: 17
                                                    }, this),
                                                    "Add Log"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 258,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 250,
                                        columnNumber: 13
                                    }, this),
                                    logError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-rose-700",
                                        children: logError
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 267,
                                        columnNumber: 26
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 225,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "pt-4 border-t border-slate-200",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between text-xs text-slate-500 mb-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Cumulative Logged Study"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 272,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-mono-tabular font-semibold text-slate-900",
                                                children: [
                                                    (summary.totalMins / 60).toFixed(1),
                                                    " hrs total"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 273,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 271,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "grid grid-cols-2 gap-x-6 gap-y-2 text-xs",
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((sub)=>{
                                            const mins = summary.bySubject[sub.id] ?? 0;
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between py-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-slate-600 truncate pr-2",
                                                        children: sub.shortCode
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 282,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono-tabular text-slate-900",
                                                        children: [
                                                            mins,
                                                            "m"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 283,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, sub.id, true, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 281,
                                                columnNumber: 19
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 277,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 270,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/StudyLogView.tsx",
                        lineNumber: 217,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/StudyLogView.tsx",
                lineNumber: 130,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "px-6 py-4 border-b border-slate-200 flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-sm font-semibold text-slate-900",
                                children: "Recent Study Sessions"
                            }, void 0, false, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 295,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-xs font-mono-tabular text-slate-500",
                                children: [
                                    sessions.length,
                                    " entries"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/StudyLogView.tsx",
                                lineNumber: 296,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/StudyLogView.tsx",
                        lineNumber: 294,
                        columnNumber: 9
                    }, this),
                    sessions.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-8 text-center text-xs text-slate-500",
                        children: "No study sessions logged yet. Start the focus timer or add your offline reading time."
                    }, void 0, false, {
                        fileName: "[project]/src/components/StudyLogView.tsx",
                        lineNumber: 302,
                        columnNumber: 11
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "overflow-x-auto",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                            className: "w-full text-left border-collapse",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        className: "border-b border-slate-200 text-xs text-slate-500 bg-slate-50",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-6 font-medium",
                                                children: "Subject"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 310,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-4 font-medium",
                                                children: "Covered Note"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 311,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-4 font-medium text-right",
                                                children: "Duration"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 312,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-4 font-medium text-right",
                                                children: "Date"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 313,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                className: "py-2.5 px-6 font-medium text-right",
                                                children: "Remove"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/StudyLogView.tsx",
                                                lineNumber: 314,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                        lineNumber: 309,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/StudyLogView.tsx",
                                    lineNumber: 308,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                    className: "divide-y divide-slate-200 text-sm",
                                    children: sessions.map((ses)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            className: "hover:bg-slate-50",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-6 font-medium text-slate-900",
                                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][ses.subjectId]?.nameBn ?? ses.subjectId
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/StudyLogView.tsx",
                                                    lineNumber: 320,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-4 text-slate-600",
                                                    children: ses.note || 'Focused study session'
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/StudyLogView.tsx",
                                                    lineNumber: 323,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-800",
                                                    children: [
                                                        ses.minutes,
                                                        " min"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/StudyLogView.tsx",
                                                    lineNumber: 326,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-4 text-right font-mono-tabular text-xs text-slate-500",
                                                    children: ses.createdAt ? ses.createdAt.toDate().toLocaleDateString() : 'Just now'
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/StudyLogView.tsx",
                                                    lineNumber: 329,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "py-3 px-6 text-right",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        "aria-label": "Delete study session",
                                                        onClick: ()=>user && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteStudySession"])(user.uid, ses.id),
                                                        className: "text-slate-400 hover:text-rose-600 p-1 cursor-pointer",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                            className: "w-3.5 h-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/StudyLogView.tsx",
                                                            lineNumber: 339,
                                                            columnNumber: 25
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/StudyLogView.tsx",
                                                        lineNumber: 333,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/StudyLogView.tsx",
                                                    lineNumber: 332,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, ses.id, true, {
                                            fileName: "[project]/src/components/StudyLogView.tsx",
                                            lineNumber: 319,
                                            columnNumber: 19
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/components/StudyLogView.tsx",
                                    lineNumber: 317,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/StudyLogView.tsx",
                            lineNumber: 307,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/StudyLogView.tsx",
                        lineNumber: 306,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/StudyLogView.tsx",
                lineNumber: 293,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/StudyLogView.tsx",
        lineNumber: 120,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/SyllabusView.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "SyllabusView",
    ()=>SyllabusView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/search.js [app-ssr] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
const STATUS_OPTIONS = [
    {
        value: 'not_started',
        label: 'Not Started'
    },
    {
        value: 'in_progress',
        label: 'In Progress'
    },
    {
        value: 'revised',
        label: 'Revised'
    },
    {
        value: 'mastered',
        label: 'Mastered'
    }
];
function SyllabusView({ syllabusProgress, initialSubject = 'all' }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [selectedSubject, setSelectedSubject] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialSubject);
    const [statusFilter, setStatusFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [searchQuery, setSearchQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [savingId, setSavingId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const filteredTopics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const q = searchQuery.trim().toLowerCase();
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SYLLABUS_TOPICS"].filter((topic)=>{
            if (selectedSubject !== 'all' && topic.subjectId !== selectedSubject) {
                return false;
            }
            const currentStatus = syllabusProgress[topic.id]?.status ?? 'not_started';
            if (statusFilter !== 'all' && currentStatus !== statusFilter) {
                return false;
            }
            if (q) {
                const hay = `${topic.title} ${topic.subtopics}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [
        selectedSubject,
        statusFilter,
        searchQuery,
        syllabusProgress
    ]);
    const handleStatusChange = async (topicId, subjectId, nextStatus)=>{
        if (!user) return;
        const currentConfidence = syllabusProgress[topicId]?.confidence ?? 3;
        setSavingId(topicId);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveSyllabusProgress"])(user.uid, topicId, subjectId, nextStatus, currentConfidence);
        } finally{
            setSavingId(null);
        }
    };
    const handleConfidenceChange = async (topicId, subjectId, nextConfidence)=>{
        if (!user) return;
        const currentStatus = syllabusProgress[topicId]?.status ?? 'in_progress';
        setSavingId(topicId);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveSyllabusProgress"])(user.uid, topicId, subjectId, currentStatus, nextConfidence);
        } finally{
            setSavingId(null);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "font-display text-2xl font-bold text-slate-900",
                                children: "BCS Preliminary Syllabus Tracker"
                            }, void 0, false, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 84,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-slate-600 mt-1",
                                children: "Update mastery stages and confidence levels across every PSC syllabus unit."
                            }, void 0, false, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 87,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/SyllabusView.tsx",
                        lineNumber: 83,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-xs font-mono-tabular text-slate-500",
                        children: [
                            "Showing ",
                            filteredTopics.length,
                            " of ",
                            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SYLLABUS_TOPICS"].length,
                            " topics"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/SyllabusView.tsx",
                        lineNumber: 91,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/SyllabusView.tsx",
                lineNumber: 82,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                value: selectedSubject,
                                onChange: (e)=>setSelectedSubject(e.target.value),
                                "aria-label": "Filter by subject",
                                className: "px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "all",
                                        children: "All 10 Subjects (200 Marks)"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/SyllabusView.tsx",
                                        lineNumber: 105,
                                        columnNumber: 13
                                    }, this),
                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["BCS_SUBJECTS"].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: s.id,
                                            children: [
                                                s.nameBn,
                                                " (",
                                                s.marks,
                                                ")"
                                            ]
                                        }, s.id, true, {
                                            fileName: "[project]/src/components/SyllabusView.tsx",
                                            lineNumber: 107,
                                            columnNumber: 15
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 99,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setStatusFilter('all'),
                                        className: `px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${statusFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`,
                                        children: "All"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/SyllabusView.tsx",
                                        lineNumber: 114,
                                        columnNumber: 13
                                    }, this),
                                    STATUS_OPTIONS.map((opt)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setStatusFilter(opt.value),
                                            className: `px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${statusFilter === opt.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`,
                                            children: opt.label
                                        }, opt.value, false, {
                                            fileName: "[project]/src/components/SyllabusView.tsx",
                                            lineNumber: 126,
                                            columnNumber: 15
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 113,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/SyllabusView.tsx",
                        lineNumber: 98,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "relative min-w-[240px]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {
                                className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                            }, void 0, false, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 143,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "search",
                                value: searchQuery,
                                onChange: (e)=>setSearchQuery(e.target.value),
                                placeholder: "Search topic or keyword...",
                                className: "w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                            }, void 0, false, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 144,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/SyllabusView.tsx",
                        lineNumber: 142,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/SyllabusView.tsx",
                lineNumber: 97,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border border-slate-200 rounded-xl divide-y divide-slate-200",
                children: filteredTopics.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "p-10 text-center text-sm text-slate-500",
                    children: "No syllabus topics match your current filter. Try clearing the search or status filter."
                }, void 0, false, {
                    fileName: "[project]/src/components/SyllabusView.tsx",
                    lineNumber: 157,
                    columnNumber: 11
                }, this) : filteredTopics.map((topic)=>{
                    const sub = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["SUBJECT_MAP"][topic.subjectId];
                    const progress = syllabusProgress[topic.id];
                    const status = progress?.status ?? 'not_started';
                    const confidence = progress?.confidence ?? 3;
                    const isSaving = savingId === topic.id;
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "max-w-2xl",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs text-slate-500 mb-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: sub.nameEn
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/SyllabusView.tsx",
                                                lineNumber: 175,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mx-2",
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/SyllabusView.tsx",
                                                lineNumber: 176,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-mono-tabular",
                                                children: topic.weightHint
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/SyllabusView.tsx",
                                                lineNumber: 177,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/SyllabusView.tsx",
                                        lineNumber: 174,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-base font-semibold text-slate-900",
                                        children: topic.title
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/SyllabusView.tsx",
                                        lineNumber: 179,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm text-slate-600 mt-1 leading-relaxed",
                                        children: topic.subtopics
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/SyllabusView.tsx",
                                        lineNumber: 180,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 173,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center gap-4 shrink-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-1.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-xs text-slate-500 mr-1",
                                                children: "Confidence"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/SyllabusView.tsx",
                                                lineNumber: 186,
                                                columnNumber: 21
                                            }, this),
                                            [
                                                1,
                                                2,
                                                3,
                                                4,
                                                5
                                            ].map((lvl)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: isSaving,
                                                    onClick: ()=>handleConfidenceChange(topic.id, topic.subjectId, lvl),
                                                    className: `w-7 h-7 text-xs font-mono-tabular rounded-md border transition-colors cursor-pointer ${confidence >= lvl ? 'bg-emerald-800 border-emerald-800 text-white' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`,
                                                    children: lvl
                                                }, lvl, false, {
                                                    fileName: "[project]/src/components/SyllabusView.tsx",
                                                    lineNumber: 188,
                                                    columnNumber: 23
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/SyllabusView.tsx",
                                        lineNumber: 185,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: status,
                                        disabled: isSaving,
                                        onChange: (e)=>handleStatusChange(topic.id, topic.subjectId, e.target.value),
                                        "aria-label": `Status for ${topic.title}`,
                                        className: `px-3 py-2 text-xs font-medium rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer ${status === 'mastered' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : status === 'revised' ? 'bg-sky-50 border-sky-200 text-sky-900' : status === 'in_progress' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-slate-200 text-slate-700'}`,
                                        children: STATUS_OPTIONS.map((opt)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: opt.value,
                                                children: opt.label
                                            }, opt.value, false, {
                                                fileName: "[project]/src/components/SyllabusView.tsx",
                                                lineNumber: 227,
                                                columnNumber: 23
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/SyllabusView.tsx",
                                        lineNumber: 205,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/SyllabusView.tsx",
                                lineNumber: 183,
                                columnNumber: 17
                            }, this)
                        ]
                    }, topic.id, true, {
                        fileName: "[project]/src/components/SyllabusView.tsx",
                        lineNumber: 169,
                        columnNumber: 15
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/src/components/SyllabusView.tsx",
                lineNumber: 155,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/SyllabusView.tsx",
        lineNumber: 81,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/WorkspaceShell.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "WorkspaceApp",
    ()=>WorkspaceApp
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-open.js [app-ssr] (ecmascript) <export default as BookOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckSquare$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/square-check-big.js [app-ssr] (ecmascript) <export default as CheckSquare>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/clock.js [app-ssr] (ecmascript) <export default as Clock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-text.js [app-ssr] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$graduation$2d$cap$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__GraduationCap$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/graduation-cap.js [app-ssr] (ecmascript) <export default as GraduationCap>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layout-dashboard.js [app-ssr] (ecmascript) <export default as LayoutDashboard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-out.js [app-ssr] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/menu.js [app-ssr] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$timer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Timer$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/timer.js [app-ssr] (ecmascript) <export default as Timer>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$AuthGate$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/AuthGate.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ErrorBoundary$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ErrorBoundary.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ModelTestView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ModelTestView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$NotesView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/NotesView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$OverviewView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/OverviewView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$PracticeView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/PracticeView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$StudyLogView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/StudyLogView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$SyllabusView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/SyllabusView.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsQuestions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__RICH_BCS_MCQ_BANK__as__CURATED_MCQ_BANK$3e$__ = __turbopack_context__.i("[project]/src/data/bcsQuestions.ts [app-ssr] (ecmascript) <export RICH_BCS_MCQ_BANK as CURATED_MCQ_BANK>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
;
;
;
;
;
;
;
;
const NAV_ITEMS = [
    {
        id: 'overview',
        label: 'Overview',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
    },
    {
        id: 'syllabus',
        label: 'Syllabus Tracker',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckSquare$3e$__["CheckSquare"]
    },
    {
        id: 'practice',
        label: 'MCQ Practice',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"]
    },
    {
        id: 'model-test',
        label: 'Model Test',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$timer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Timer$3e$__["Timer"]
    },
    {
        id: 'notes',
        label: 'Notes & Mistakes',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"]
    },
    {
        id: 'study-log',
        label: 'Focus & Study Log',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__["Clock"]
    }
];
function WorkspaceContent() {
    const { user, profile, authLoading, profileReady, signOutUser } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [activeView, setActiveView] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('overview');
    const [practiceSubject, setPracticeSubject] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [practiceMode, setPracticeMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [mobileNavOpen, setMobileNavOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [syllabusItems, setSyllabusItems] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [questionProgItems, setQuestionProgItems] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [customQuestions, setCustomQuestions] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [modelTests, setModelTests] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [notes, setNotes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [tasks, setTasks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [sessions, setSessions] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!user || !profileReady) {
            setSyllabusItems([]);
            setQuestionProgItems([]);
            setCustomQuestions([]);
            setModelTests([]);
            setNotes([]);
            setTasks([]);
            setSessions([]);
            return;
        }
        const unsubs = [
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["subscribeUserCollection"])(user.uid, 'syllabusProgress', setSyllabusItems),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["subscribeUserCollection"])(user.uid, 'questionProgress', setQuestionProgItems),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["subscribeUserCollection"])(user.uid, 'customQuestions', setCustomQuestions, 'createdAt'),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["subscribeUserCollection"])(user.uid, 'modelTestResults', setModelTests, 'createdAt'),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["subscribeUserCollection"])(user.uid, 'studyNotes', setNotes, 'updatedAt'),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["subscribeUserCollection"])(user.uid, 'studyTasks', setTasks, 'createdAt'),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$bcsStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["subscribeUserCollection"])(user.uid, 'studySessions', setSessions, 'createdAt')
        ];
        return ()=>{
            unsubs.forEach((u)=>u());
        };
    }, [
        user,
        profileReady
    ]);
    const syllabusMap = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const map = {};
        syllabusItems.forEach((item)=>{
            map[item.topicId] = item;
        });
        return map;
    }, [
        syllabusItems
    ]);
    const questionProgressMap = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const map = {};
        questionProgItems.forEach((item)=>{
            map[item.questionId] = item;
        });
        return map;
    }, [
        questionProgItems
    ]);
    const allQuestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const customMapped = customQuestions.map((cq)=>({
                id: cq.id,
                subjectId: cq.subjectId,
                question: cq.question,
                options: cq.options,
                correctIndex: cq.correctIndex,
                explanation: cq.explanation,
                source: cq.source,
                bcsBatch: 'My Bank',
                batchGroup: 'custom',
                isCustom: true
            }));
        return [
            ...customMapped,
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsQuestions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__RICH_BCS_MCQ_BANK__as__CURATED_MCQ_BANK$3e$__["CURATED_MCQ_BANK"]
        ];
    }, [
        customQuestions
    ]);
    const handleNavigate = (view, subjectFilter = 'all', mode = 'all')=>{
        setPracticeSubject(subjectFilter);
        setPracticeMode(mode);
        setActiveView(view);
        setMobileNavOpen(false);
    };
    if (authLoading) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-sm text-slate-600",
                children: "Loading your BCS study workspace..."
            }, void 0, false, {
                fileName: "[project]/src/components/WorkspaceShell.tsx",
                lineNumber: 179,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/WorkspaceShell.tsx",
            lineNumber: 178,
            columnNumber: 7
        }, this);
    }
    if (!user) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$AuthGate$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AuthGate"], {}, void 0, false, {
            fileName: "[project]/src/components/WorkspaceShell.tsx",
            lineNumber: 185,
            columnNumber: 12
        }, this);
    }
    const activeNavLabel = NAV_ITEMS.find((n)=>n.id === activeView)?.label ?? 'Overview';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-[#F8FAFC] text-slate-900 flex",
        children: [
            mobileNavOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 z-30 bg-slate-900/40 lg:hidden",
                onClick: ()=>setMobileNavOpen(false)
            }, void 0, false, {
                fileName: "[project]/src/components/WorkspaceShell.tsx",
                lineNumber: 193,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                className: `fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-150 lg:static lg:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "px-6 py-5 border-b border-slate-200 flex items-center justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$graduation$2d$cap$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__GraduationCap$3e$__["GraduationCap"], {
                                                className: "w-5 h-5 text-emerald-800 shrink-0"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                                lineNumber: 207,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap",
                                                children: "BCS Prep Desk"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                                lineNumber: 208,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 206,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        "aria-label": "Close navigation",
                                        onClick: ()=>setMobileNavOpen(false),
                                        className: "lg:hidden p-1 text-slate-500 hover:text-slate-900 cursor-pointer",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                            className: "w-4 h-4"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/WorkspaceShell.tsx",
                                            lineNumber: 218,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 212,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 205,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                                className: "p-3 space-y-1",
                                "aria-label": "Primary Workspace Navigation",
                                children: NAV_ITEMS.map((item)=>{
                                    const Icon = item.icon;
                                    const isActive = activeView === item.id;
                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>handleNavigate(item.id),
                                        className: `w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${isActive ? 'bg-emerald-50 text-emerald-900' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                                className: `w-4 h-4 shrink-0 ${isActive ? 'text-emerald-800' : 'text-slate-400'}`
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                                lineNumber: 237,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: item.label
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                                lineNumber: 242,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, item.id, true, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 227,
                                        columnNumber: 17
                                    }, this);
                                })
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 222,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                        lineNumber: 204,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-4 border-t border-slate-200 space-y-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "px-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-sm font-medium text-slate-900 truncate",
                                        children: profile?.displayName ?? user.displayName ?? 'Aspirant'
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 251,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs text-slate-500 truncate",
                                        children: profile?.targetBcs ?? '47th BCS'
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 254,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 250,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: signOutUser,
                                className: "w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                        className: "w-3.5 h-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 263,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Sign out"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 264,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 258,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                        lineNumber: 249,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/WorkspaceShell.tsx",
                lineNumber: 199,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 min-w-0 flex flex-col",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                        className: "bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-3 min-w-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        "aria-label": "Open navigation",
                                        onClick: ()=>setMobileNavOpen(true),
                                        className: "lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 cursor-pointer",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__["Menu"], {
                                            className: "w-5 h-5"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/WorkspaceShell.tsx",
                                            lineNumber: 278,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 272,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-sm text-slate-500 truncate",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Workspace"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                                lineNumber: 281,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mx-2",
                                                "aria-hidden": "true",
                                                children: "/"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                                lineNumber: 282,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-semibold text-slate-900",
                                                children: activeNavLabel
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                                lineNumber: 283,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                                        lineNumber: 280,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 271,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>handleNavigate('model-test'),
                                className: "px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                                children: "Start Model Test"
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 287,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                        lineNumber: 270,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                        className: "flex-1 max-w-6xl w-full mx-auto px-6 py-8",
                        children: [
                            activeView === 'overview' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$OverviewView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OverviewView"], {
                                syllabusProgress: syllabusMap,
                                questionProgress: questionProgressMap,
                                modelTests: modelTests,
                                tasks: tasks,
                                sessions: sessions,
                                onNavigate: handleNavigate
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 298,
                                columnNumber: 13
                            }, this),
                            activeView === 'syllabus' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$SyllabusView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SyllabusView"], {
                                syllabusProgress: syllabusMap,
                                initialSubject: practiceSubject
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 308,
                                columnNumber: 13
                            }, this),
                            activeView === 'practice' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$PracticeView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PracticeView"], {
                                allQuestions: allQuestions,
                                questionProgress: questionProgressMap,
                                initialSubject: practiceSubject,
                                initialMode: practiceMode
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 314,
                                columnNumber: 13
                            }, this),
                            activeView === 'model-test' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ModelTestView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ModelTestView"], {
                                allQuestions: allQuestions,
                                questionProgress: questionProgressMap,
                                modelTests: modelTests
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 322,
                                columnNumber: 13
                            }, this),
                            activeView === 'notes' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$NotesView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NotesView"], {
                                notes: notes,
                                allQuestions: allQuestions,
                                questionProgress: questionProgressMap,
                                onNavigatePractice: handleNavigate
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 329,
                                columnNumber: 13
                            }, this),
                            activeView === 'study-log' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$StudyLogView$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["StudyLogView"], {
                                sessions: sessions
                            }, void 0, false, {
                                fileName: "[project]/src/components/WorkspaceShell.tsx",
                                lineNumber: 336,
                                columnNumber: 42
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/WorkspaceShell.tsx",
                        lineNumber: 296,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/WorkspaceShell.tsx",
                lineNumber: 269,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/WorkspaceShell.tsx",
        lineNumber: 191,
        columnNumber: 5
    }, this);
}
function WorkspaceApp() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ErrorBoundary$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ErrorBoundary"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AuthProvider"], {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(WorkspaceContent, {}, void 0, false, {
                fileName: "[project]/src/components/WorkspaceShell.tsx",
                lineNumber: 347,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/WorkspaceShell.tsx",
            lineNumber: 346,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/WorkspaceShell.tsx",
        lineNumber: 345,
        columnNumber: 5
    }, this);
}
}),"[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$auth$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/auth/dist/index.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__$5f$__as__onAuthStateChanged$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/node-esm/totp-Cx8BEadN.js [app-ssr] (ecmascript) <export _ as onAuthStateChanged>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__ai__as__signInWithPopup$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/node-esm/totp-Cx8BEadN.js [app-ssr] (ecmascript) <export ai as signInWithPopup>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__ak__as__signOut$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/node-esm/totp-Cx8BEadN.js [app-ssr] (ecmascript) <export ak as signOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$firestore$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/firestore/dist/index.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/common-leYbMIxr.node.mjs [app-ssr] (ecmascript) <export t as doc>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/common-leYbMIxr.node.mjs [app-ssr] (ecmascript) <export bk as serverTimestamp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/firebase.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/validation.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
function AuthProvider({ children }) {
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [profile, setProfile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authLoading, setAuthLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [profileReady, setProfileReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [authError, setAuthError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [signingIn, setSigningIn] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let unsubscribeProfile = null;
        const unsubscribeAuth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__$5f$__as__onAuthStateChanged$3e$__["onAuthStateChanged"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"], async (firebaseUser)=>{
            if (unsubscribeProfile) {
                unsubscribeProfile();
                unsubscribeProfile = null;
            }
            setUser(firebaseUser);
            setAuthError(null);
            if (!firebaseUser) {
                setProfile(null);
                setProfileReady(false);
                setAuthLoading(false);
                return;
            }
            const profilePath = `users/${firebaseUser.uid}`;
            const profileRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', firebaseUser.uid);
            try {
                const snapshot = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getDoc"])(profileRef);
                if (!snapshot.exists()) {
                    const fallbackName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["truncateUtf8"])(firebaseUser.displayName || 'BCS Aspirant', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].displayNameMaxBytes);
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])(profileRef, {
                        uid: firebaseUser.uid,
                        displayName: fallbackName || 'BCS Aspirant',
                        targetBcs: '47th BCS',
                        dailyGoalMinutes: 240,
                        examDate: '',
                        createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])(),
                        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
                    });
                }
                unsubscribeProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["onSnapshot"])(profileRef, (docSnap)=>{
                    if (docSnap.exists()) {
                        setProfile(docSnap.data());
                        setProfileReady(true);
                    }
                    setAuthLoading(false);
                }, (error)=>{
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].GET, profilePath);
                });
            } catch (error) {
                setAuthLoading(false);
                setProfileReady(false);
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, profilePath);
            }
        });
        return ()=>{
            if (unsubscribeProfile) {
                unsubscribeProfile();
            }
            unsubscribeAuth();
        };
    }, []);
    const signInWithGoogle = async ()=>{
        setSigningIn(true);
        setAuthError(null);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__ai__as__signInWithPopup$3e$__["signInWithPopup"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"], __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["googleProvider"]);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Could not sign in with Google.';
            if (!message.includes('popup-closed-by-user')) {
                setAuthError('Sign-in did not complete. Please allow popups and try again.');
            }
        } finally{
            setSigningIn(false);
        }
    };
    const signOutUser = async ()=>{
        setAuthError(null);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__ak__as__signOut$3e$__["signOut"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"]);
    };
    const updateProfileSettings = async (updates)=>{
        if (!user) return;
        const profilePath = `users/${user.uid}`;
        const cleanName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(updates.displayName, 'Display name', 1, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].displayNameMaxBytes);
        const cleanTarget = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(updates.targetBcs, 'Target BCS', 2, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].targetBcsMaxBytes);
        const cleanMinutes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(updates.dailyGoalMinutes, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].dailyGoalMin, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].dailyGoalMax);
        const cleanExamDate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["truncateUtf8"])(updates.examDate, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].examDateMaxBytes);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["updateDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', user.uid), {
                displayName: cleanName,
                targetBcs: cleanTarget,
                dailyGoalMinutes: cleanMinutes,
                examDate: cleanExamDate,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, profilePath);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            profile,
            authLoading,
            profileReady,
            authError,
            signingIn,
            signInWithGoogle,
            signOutUser,
            updateProfileSettings
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/contexts/AuthContext.tsx",
        lineNumber: 194,
        columnNumber: 5
    }, this);
}
function useAuth() {
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used inside AuthProvider');
    }
    return ctx;
}
}),"[project]/src/data/bcsData.ts [app-ssr] (ecmascript) <locals>",((__turbopack_context__) => {


__turbopack_context__.s([
    "BCS_SUBJECTS",
    ()=>BCS_SUBJECTS,
    "BCS_SYLLABUS_TOPICS",
    ()=>BCS_SYLLABUS_TOPICS,
    "SUBJECT_MAP",
    ()=>SUBJECT_MAP
]);
;
const BCS_SUBJECTS = [
    {
        id: 'bangla',
        nameEn: 'Bangla Language & Literature',
        nameBn: 'বাংলা ভাষা ও সাহিত্য',
        marks: 35,
        shortCode: 'BN',
        focusSummary: 'ব্যাকরণ (১৫) ও বাংলা সাহিত্য (২০)'
    },
    {
        id: 'english',
        nameEn: 'English Language & Literature',
        nameBn: 'ইংরেজি ভাষা ও সাহিত্য',
        marks: 35,
        shortCode: 'EN',
        focusSummary: 'Grammar & Usage (20) and Literature (15)'
    },
    {
        id: 'bangladesh',
        nameEn: 'Bangladesh Affairs',
        nameBn: 'বাংলাদেশ বিষয়াবলি',
        marks: 30,
        shortCode: 'BD',
        focusSummary: 'মুক্তিযুদ্ধ, সংবিধান, অর্থনীতি, শাসনব্যবস্থা ও অর্জন'
    },
    {
        id: 'international',
        nameEn: 'International Affairs',
        nameBn: 'আন্তর্জাতিক বিষয়াবলি',
        marks: 20,
        shortCode: 'IA',
        focusSummary: 'বৈশ্বিক ইতিহাস, ভূ-রাজনীতি, আন্তর্জাতিক সংস্থা ও চুক্তি'
    },
    {
        id: 'geography',
        nameEn: 'Geography, Environment & Disaster',
        nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা',
        marks: 10,
        shortCode: 'GEO',
        focusSummary: 'বাংলাদেশের ভৌগোলিক অবস্থান, জলবায়ু ও দুর্যোগ ব্যবস্থাপনা'
    },
    {
        id: 'science',
        nameEn: 'General Science',
        nameBn: 'সাধারণ বিজ্ঞান',
        marks: 15,
        shortCode: 'SCI',
        focusSummary: 'ভৌত বিজ্ঞান, জীববিজ্ঞান ও আধুনিক বিজ্ঞান'
    },
    {
        id: 'ict',
        nameEn: 'Computer & Information Technology',
        nameBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি',
        marks: 15,
        shortCode: 'ICT',
        focusSummary: 'হার্ডওয়্যার, সফটওয়্যার, নেটওয়ার্কিং ও সাইবার নিরাপত্তা'
    },
    {
        id: 'math',
        nameEn: 'Mathematical Reasoning',
        nameBn: 'গাণিতিক যুক্তি',
        marks: 15,
        shortCode: 'MATH',
        focusSummary: 'পাটিগণিত, বীজগণিত, জ্যামিতি ও বিন্যাস-সমাবেশ'
    },
    {
        id: 'mental',
        nameEn: 'Mental Ability',
        nameBn: 'মানসিক দক্ষতা',
        marks: 15,
        shortCode: 'MA',
        focusSummary: 'ভাষাগত যুক্তি, সংখ্যা-শৃঙ্খল, স্থানাঙ্ক ও বানান শুদ্ধি'
    },
    {
        id: 'ethics',
        nameEn: 'Ethics, Values & Good Governance',
        nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন',
        marks: 10,
        shortCode: 'ETH',
        focusSummary: 'সুশাসনের উপাদান, প্রশাসনিক নৈতিকতা ও মূল্যবোধ'
    }
];
const SUBJECT_MAP = BCS_SUBJECTS.reduce((acc, item)=>{
    acc[item.id] = item;
    return acc;
}, {});
const BCS_SYLLABUS_TOPICS = [
    // Bangla (35)
    {
        id: 'bn_grammar_phonology',
        subjectId: 'bangla',
        title: 'ধ্বনি, বর্ণ ও ণ-ত্ব ষ-ত্ব বিধান',
        subtopics: 'ধ্বনি পরিবর্তন, স্বরসঙ্গতি, যুক্তবর্ণ, ণ-ত্ব ও ষ-ত্ব বিধানের ব্যতিক্রম',
        weightHint: '৩–৪ নম্বর'
    },
    {
        id: 'bn_grammar_sandhi_samas',
        subjectId: 'bangla',
        title: 'সন্ধি, সমাস, উপসর্গ ও প্রত্যয়',
        subtopics: 'স্বর ও ব্যঞ্জন সন্ধি, দ্বন্দ্ব-কর্মধারয়-তৎপুরুষ-বহুব্রীহি সমাস, কৃৎ ও তদ্ধিত প্রত্যয়',
        weightHint: '৫–৬ নম্বর'
    },
    {
        id: 'bn_grammar_vocab',
        subjectId: 'bangla',
        title: 'সমার্থক, বিপরীত শব্দ, বাগধারা ও বানান শুদ্ধি',
        subtopics: 'পারিভাষিক শব্দ, এক কথায় প্রকাশ, বাক্য ও বানান শুদ্ধি',
        weightHint: '৫–৬ নম্বর'
    },
    {
        id: 'bn_lit_ancient_medieval',
        subjectId: 'bangla',
        title: 'প্রাচীন ও মধ্যযুগের বাংলা সাহিত্য',
        subtopics: 'চর্যাপদ, শ্রীকৃষ্ণকীর্তন, বৈষ্ণব পদাবলি, মঙ্গলকাব্য, রোমান্টিক প্রণয়োপাখ্যান ও নাথসাহিত্য',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'bn_lit_modern_pioneers',
        subjectId: 'bangla',
        title: 'আধুনিক যুগ ও প্রধান সাহিত্যিকগণ',
        subtopics: 'ফোর্ট উইলিয়াম কলেজ, রবীন্দ্রনাথ, নজরুল, বঙ্কিমচন্দ্র, মধুসূদন, শরৎচন্দ্র, জসীমউদদীন',
        weightHint: '১০ নম্বর'
    },
    {
        id: 'bn_lit_liberation_journals',
        subjectId: 'bangla',
        title: 'মুক্তিযুদ্ধভিত্তিক সাহিত্য ও সাময়িকপত্র',
        subtopics: 'মুক্তিযুদ্ধের উপন্যাস-নাটক-কবিতা, সবুজপত্র, কল্লোল, শিখা, সওগাত ও ভাষা আন্দোলনভিত্তিক রচনা',
        weightHint: '৫ নম্বর'
    },
    // English (35)
    {
        id: 'en_parts_of_speech',
        subjectId: 'english',
        title: 'Parts of Speech, Determiners & Noun/Pronoun',
        subtopics: 'Countable/uncountable, gerund vs participle, relative pronouns, modifiers',
        weightHint: '5 Marks'
    },
    {
        id: 'en_tense_voice_narration',
        subjectId: 'english',
        title: 'Right Form of Verbs, Conditionals, Voice & Narration',
        subtopics: 'Subjunctive mood, zero-to-third conditionals, passive transformations, reported speech',
        weightHint: '5 Marks'
    },
    {
        id: 'en_clauses_correction',
        subjectId: 'english',
        title: 'Clauses, Phrases, Sentence Correction & Prepositions',
        subtopics: 'Noun/adjective/adverb clauses, appropriate prepositions, subject-verb agreement',
        weightHint: '5 Marks'
    },
    {
        id: 'en_vocab_idioms',
        subjectId: 'english',
        title: 'Synonyms, Antonyms, Idioms & Spelling',
        subtopics: 'High-frequency BCS vocabulary, group verbs, one-word substitutions',
        weightHint: '5 Marks'
    },
    {
        id: 'en_lit_periods',
        subjectId: 'english',
        title: 'Periods of English Literature & Shakespeare',
        subtopics: 'Renaissance, Romantic, Victorian, Modern & Post-modern eras; Shakespearean plays & quotes',
        weightHint: '8 Marks'
    },
    {
        id: 'en_lit_authors_terms',
        subjectId: 'english',
        title: 'Major Authors, Literary Terms & Quotations',
        subtopics: 'Wordsworth, Keats, Shelley, Dickens, Eliot, Shaw, Yeats, literary devices (metaphor, irony, elegy)',
        weightHint: '7 Marks'
    },
    // Bangladesh Affairs (30)
    {
        id: 'bd_ancient_history',
        subjectId: 'bangladesh',
        title: 'প্রাচীন বাংলার জনপদ, সুলতানি ও মুঘল আমল',
        subtopics: 'পুণ্ড্র, বঙ্গ, সমতট, পাল ও সেন বংশ, ইলিয়াস শাহী ও স্বাধীন সুলতানি আমল, বারো ভূঁইয়া',
        weightHint: '৬ নম্বর'
    },
    {
        id: 'bd_movement_1947_1971',
        subjectId: 'bangladesh',
        title: 'ভাষা আন্দোলন থেকে মহান মুক্তিযুদ্ধ (১৯৪৭–১৯৭১)',
        subtopics: '১৯৫২ ভাষা আন্দোলন, ১৯৫৪ নির্বাচন, ৬ দফা, ৬৯-এর গণঅভ্যুত্থান, ৭০-এর নির্বাচন, মুজিবনগর সরকার ও ১১ সেক্টর',
        weightHint: '৮ নম্বর'
    },
    {
        id: 'bd_constitution',
        subjectId: 'bangladesh',
        title: 'বাংলাদেশের সংবিধান ও সংশোধনীসমূহ',
        subtopics: 'রাষ্ট্রপরিচালনার মূলনীতি, মৌলিক অধিকার, সংসদ ও বিচার বিভাগ, তফসিল ও গুরুত্বপূর্ণ সংশোধনী',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'bd_economy_budget',
        subjectId: 'bangladesh',
        title: 'বাংলাদেশের অর্থনীতি, বাজেট ও কৃষি-শিল্প',
        subtopics: 'জিডিপি, বৈদেশিক মুদ্রার রিজার্ভ, রেমিট্যান্স, তৈরি পোশাক, অর্থনৈতিক সমীক্ষা ও পঞ্চবার্ষিক পরিকল্পনা',
        weightHint: '৬ নম্বর'
    },
    {
        id: 'bd_culture_mega_projects',
        subjectId: 'bangladesh',
        title: 'জনসংখ্যা, নৃগোষ্ঠী, মেগা প্রকল্প ও জাতীয় অর্জন',
        subtopics: 'ক্ষুদ্র নৃগোষ্ঠী, পদ্মা সেতু, মেট্রোরেল, রূপপুর, স্বীকৃতি ও সমসাময়িক বিষয়াবলি',
        weightHint: '৫ নম্বর'
    },
    // International Affairs (20)
    {
        id: 'ia_geopolitics_history',
        subjectId: 'international',
        title: 'বৈশ্বিক ইতিহাস, ভূ-রাজনীতি ও প্রধান অঞ্চল',
        subtopics: 'প্রথম ও দ্বিতীয় বিশ্বযুদ্ধ, স্নায়ুযুদ্ধ, মধ্যপ্রাচ্য, ইন্দো-প্যাসিফিক ও সীমান্তরেখা',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'ia_un_organizations',
        subjectId: 'international',
        title: 'জাতিসংঘ ও আন্তর্জাতিক সংস্থাসমূহ',
        subtopics: 'UN অঙ্গসংগঠন, বিশ্বব্যাংক, IMF, WTO, SAARC, BIMSTEC, ASEAN, OIC, NATO, BRICS',
        weightHint: '৬ নম্বর'
    },
    {
        id: 'ia_treaties_conventions',
        subjectId: 'international',
        title: 'আন্তর্জাতিক চুক্তি, সনদ ও জলবায়ু কূটনীতি',
        subtopics: 'জেনেভা কনভেনশন, প্যারিস জলবায়ু চুক্তি, COP সম্মেলন, NPT, ওয়েস্টফেলিয়া ও ডব্লিউটিও চুক্তি',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'ia_current_affairs',
        subjectId: 'international',
        title: 'সাম্প্রতিক আন্তর্জাতিক ঘটনা, পুরস্কার ও শীর্ষ সম্মেলন',
        subtopics: 'নোবেল পুরস্কার, G7/G20, কমনওয়েলথ, সাম্প্রতিক নির্বাচন ও বৈশ্বিক সূচক',
        weightHint: '৪ নম্বর'
    },
    // Geography (10)
    {
        id: 'geo_bangladesh_physical',
        subjectId: 'geography',
        title: 'বাংলাদেশের ভূ-প্রকৃতি, নদ-নদী ও সীমান্ত',
        subtopics: 'টার্শিয়ারি পাহাড়, প্লাইস্টোসিন সোপান, নদ-নদীর উৎস ও মোহনা, প্রাকৃতিক সম্পদ',
        weightHint: '৪ নম্বর'
    },
    {
        id: 'geo_environment_climate',
        subjectId: 'geography',
        title: 'পরিবেশ, জীববৈচিত্র্য ও জলবায়ু পরিবর্তন',
        subtopics: 'বায়ুমণ্ডলের স্তর, গ্রিনহাউস গ্যাস, সুন্দরবন ও রামসার সাইট, বায়োম',
        weightHint: '৩ নম্বর'
    },
    {
        id: 'geo_disaster_mgmt',
        subjectId: 'geography',
        title: 'দুর্যোগ ব্যবস্থাপনা চক্র ও প্রাকৃতিক দুর্যোগ',
        subtopics: 'ঘূর্ণিঝড়, বন্যা, ভূমিকম্প বলয়, দুর্যোগ পূর্ব-মধ্য-পরবর্তী ব্যবস্থাপনা',
        weightHint: '৩ নম্বর'
    },
    // Science (15)
    {
        id: 'sci_physics',
        subjectId: 'science',
        title: 'ভৌত বিজ্ঞান: বল, আলো, তাপ, শব্দ ও বিদ্যুৎ',
        subtopics: 'পরিমাপ ও একক, নিউটনের সূত্র, প্রতিসরণ-প্রতিফলন, ওহমের সূত্র, চৌম্বকত্ব ও তেজস্ক্রিয়তা',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'sci_chemistry',
        subjectId: 'science',
        title: 'রসায়ন: মৌল, এসিড-ক্ষার, ধাতু ও দৈনন্দিন রসায়ন',
        subtopics: 'পর্যায় সারণি, pH স্কেল, সংকর ধাতু, জৈব যৌগ, পলিমার ও কাঁচ-সিমেন্ট',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'sci_biology',
        subjectId: 'science',
        title: 'জীববিজ্ঞান: কোষ, মানবদেহ, ভিটামিন ও রোগজীবাণু',
        subtopics: 'রক্ত সংবহন, স্নায়ুতন্ত্র, হরমোন, ভিটামিন ঘাটতিজনিত রোগ, ভাইরাস-ব্যাকটেরিয়া ও জিনতত্ত্ব',
        weightHint: '৫ নম্বর'
    },
    // ICT (15)
    {
        id: 'ict_hardware_memory',
        subjectId: 'ict',
        title: 'কম্পিউটার আর্কিটেকচার, CPU ও মেমোরি',
        subtopics: 'প্রজন্ম, রেজিস্টার, ক্যাশ, RAM/ROM, ইনপুট-আউটপুট ডিভাইস ও বাস',
        weightHint: '৪ নম্বর'
    },
    {
        id: 'ict_number_logic',
        subjectId: 'ict',
        title: 'সংখ্যা পদ্ধতি, কোড ও লজিক গেট',
        subtopics: 'বাইনারি-অক্টাল-হেক্সাডেসিমেল রূপান্তর, ২-এর পরিপূরক, ASCII/Unicode, বুলিয়ান অ্যালজেবরা ও গেট',
        weightHint: '৪ নম্বর'
    },
    {
        id: 'ict_network_security',
        subjectId: 'ict',
        title: 'নেটওয়ার্কিং, ওয়েব, ডেটাবেজ ও সাইবার নিরাপত্তা',
        subtopics: 'OSI/TCP-IP মডেল, টপোলজি, HTTP/DNS, RDBMS-SQL, ক্লাউড কম্পিউটিং ও ম্যালওয়্যার',
        weightHint: '৭ নম্বর'
    },
    // Math (15)
    {
        id: 'math_arithmetic',
        subjectId: 'math',
        title: 'পাটিগণিত: শতকরা, লাভ-ক্ষতি, সুদকষা ও অনুপাত',
        subtopics: 'ঐকিক নিয়ম, ল.সা.গু ও গ.সা.গু, সরল ও চক্রবৃদ্ধি মুনাফা, গড় ও মিশ্রণ',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'math_algebra',
        subjectId: 'math',
        title: 'বীজগণিত: সূচক, লগারিদম, সমীকরণ ও ধারা',
        subtopics: 'মান নির্ণয়, দ্বিঘাত সমীকরণ, অসমতা, সমান্তর ও গুণোত্তর ধারা, সেট ও ফাংশন',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'math_geometry_combo',
        subjectId: 'math',
        title: 'জ্যামিতি, পরিমিতি, বিন্যাস-সমাবেশ ও সম্ভাবনা',
        subtopics: 'ত্রিভুজ, বৃত্ত, বহুভুজের কোণ, ক্ষেত্রফল-আয়তন, Permutation, Combination ও Probability',
        weightHint: '৫ নম্বর'
    },
    // Mental Ability (15)
    {
        id: 'ma_verbal_spelling',
        subjectId: 'mental',
        title: 'ভাষাগত যুক্তি, সাদৃশ্য ও বাংলা/ইংরেজি বানান',
        subtopics: 'Analogy, সম্পর্ক নির্ণয়, শব্দার্থ, আয়না ও পানির প্রতিবিম্ব',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'ma_series_puzzle',
        subjectId: 'mental',
        title: 'সংখ্যা-শৃঙ্খল, ঘড়ি, ক্যালেন্ডার ও দিক নির্ণয়',
        subtopics: 'Missing number, ঘড়ির কাঁটার কোণ, বার নির্ণয়, ত্রিভুজ গণনা ও কোডিং-ডিকোডিং',
        weightHint: '১০ নম্বর'
    },
    // Ethics (10)
    {
        id: 'eth_values_morality',
        subjectId: 'ethics',
        title: 'মূল্যবোধ, নৈতিকতা ও নাগরিক দায়িত্ব',
        subtopics: 'নৈতিকতার উৎস, মূল্যবোধের শ্রেণিবিভাগ, ব্যক্তিগত ও সামাজিক মূল্যবোধ',
        weightHint: '৫ নম্বর'
    },
    {
        id: 'eth_good_governance',
        subjectId: 'ethics',
        title: 'সুশাসন: সংজ্ঞা, স্তম্ভ ও জাতীয় শুদ্ধাচার কৌশল',
        subtopics: 'বিশ্বব্যাংক ও UNDP-র সুশাসন উপাদান, জবাবদিহিতা, স্বচ্ছতা ও আইনের শাসন',
        weightHint: '৫ নম্বর'
    }
];
}),"[project]/src/data/bcsQuestions.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "RICH_BCS_MCQ_BANK",
    ()=>RICH_BCS_MCQ_BANK
]);
const RICH_BCS_MCQ_BANK = [
    // ================= BANGLA LANGUAGE & LITERATURE (18 Questions: 10th–50th BCS) =================
    {
        id: 'q_bn_10_01',
        subjectId: 'bangla',
        bcsBatch: '10th BCS',
        batchGroup: '10th-34th',
        question: '"সংশপ্তক" কার রচনা?',
        options: [
            'মুনীর চৌধুরী',
            'শহীদুল্লা কায়সার',
            'জহির রায়হান',
            'শওকত ওসমান'
        ],
        correctIndex: 1,
        explanation: '"সংশপ্তক" (১৯৬৫) শহীদুল্লা কায়সার রচিত একটি কালজয়ী উপন্যাস। তাঁর আরেকটি বিখ্যাত উপন্যাস "সারেং বৌ"।',
        source: '10th BCS Preliminary'
    },
    {
        id: 'q_bn_12_02',
        subjectId: 'bangla',
        bcsBatch: '12th BCS',
        batchGroup: '10th-34th',
        question: 'বাংলা সাহিত্যের প্রাচীনতম নিদর্শন "চর্যাপদ" কত সালে আবিষ্কৃত হয়?',
        options: [
            '১৯০৭ সালে',
            '১৯১৬ সালে',
            '১৯০৯ সালে',
            '১৯২০ সালে'
        ],
        correctIndex: 0,
        explanation: 'মহামহোপাধ্যায় হরপ্রসাদ শাস্ত্রী ১৯০৭ সালে নেপালের রাজদরবারের গ্রন্থাগার থেকে চর্যাপদ আবিষ্কার করেন এবং ১৯১৬ সালে বঙ্গীয় সাহিত্য পরিষদ থেকে প্রকাশ করেন।',
        source: '12th–24th BCS Classic'
    },
    {
        id: 'q_bn_15_03',
        subjectId: 'bangla',
        bcsBatch: '15th BCS',
        batchGroup: '10th-34th',
        question: '"কবর" নাটকটির রচয়িতা কে?',
        options: [
            'জসীমউদদীন',
            'মুনীর চৌধুরী',
            'নূরুল মোমেন',
            'সৈয়দ ওয়ালীউল্লাহ'
        ],
        correctIndex: 1,
        explanation: '১৯৫২ সালের ভাষা আন্দোলনের পটভূমিতে মুনীর চৌধুরী ১৯৫৩ সালে ঢাকা কেন্দ্রীয় কারাগারে বন্দি অবস্থায় "কবর" নাটকটি রচনা করেন। (জসীমউদদীনের "কবর" হলো বিখ্যাত কবিতা)।',
        source: '15th BCS Preliminary'
    },
    {
        id: 'q_bn_18_04',
        subjectId: 'bangla',
        bcsBatch: '18th BCS',
        batchGroup: '10th-34th',
        question: '"সবার উপরে মানুষ সত্য, তাহার উপরে নাই"—পঙ্‌ক্তিটির রচয়িতা কে?',
        options: [
            'জ্ঞানদাস',
            'চণ্ডীদাস',
            'বিদ্যাপতি',
            'আলাওল'
        ],
        correctIndex: 1,
        explanation: 'মধ্যযুগের বৈষ্ণব পদাবলির শ্রেষ্ঠ কবি চণ্ডীদাসের রচনায় এই অমর মানবতাবাদী বাণী পাওয়া যায়।',
        source: '18th BCS Preliminary'
    },
    {
        id: 'q_bn_22_05',
        subjectId: 'bangla',
        bcsBatch: '22nd BCS',
        batchGroup: '10th-34th',
        question: '"পদ্মাবতী" কাব্যগ্রন্থের রচয়িতা কে?',
        options: [
            'দৌলত কাজী',
            'সৈয়দ সুলতান',
            'আলাওল',
            'সাবিরিদ খান'
        ],
        correctIndex: 2,
        explanation: 'মধ্যযুগের আরাকান রাজসভার শ্রেষ্ঠ কবি মহাকবি আলাওল ১৬৫১ সালে মালিক মুহম্মদ জায়সীর হিন্দি "পদুমাবৎ" অবলম্বনে "পদ্মাবতী" কাব্য রচনা করেন।',
        source: '22nd BCS Preliminary'
    },
    {
        id: 'q_bn_26_06',
        subjectId: 'bangla',
        bcsBatch: '26th BCS',
        batchGroup: '10th-34th',
        question: 'বাংলা ভাষায় প্রথম সাময়িকপত্র কোনটি?',
        options: [
            'সমাচার দর্পণ',
            'তত্ত্ববোধিনী',
            'দিগদর্শন',
            'সবুজপত্র'
        ],
        correctIndex: 2,
        explanation: '১৮১৮ সালের এপ্রিল মাসে জন ক্লার্ক মার্শম্যানের সম্পাদনায় শ্রীরামপুর মিশন থেকে মাসিক "দিগদর্শন" প্রকাশিত হয়। এটি বাংলা ভাষার প্রথম সাময়িকপত্র।',
        source: '26th BCS Preliminary'
    },
    {
        id: 'q_bn_30_07',
        subjectId: 'bangla',
        bcsBatch: '30th BCS',
        batchGroup: '10th-34th',
        question: '"সিংহপুরুষ" কোন সমাসের উদাহরণ?',
        options: [
            'উপমান কর্মধারয়',
            'উপমিত কর্মধারয়',
            'রূপক কর্মধারয়',
            'মধ্যপদলোপী কর্মধারয়'
        ],
        correctIndex: 1,
        explanation: '"পুরুষ সিংহের ন্যায় = সিংহপুরুষ"—উপমেয় ও উপমানের মধ্যে সাধারণ ধর্মের উল্লেখ না থাকলে তাকে উপমিত কর্মধারয় সমাস বলে।',
        source: '30th BCS Preliminary'
    },
    {
        id: 'q_bn_34_08',
        subjectId: 'bangla',
        bcsBatch: '34th BCS',
        batchGroup: '10th-34th',
        question: 'নিচের কোন বানানটি বাংলা একাডেমির প্রমিত বাংলা বানানের নিয়ম অনুসারে শুদ্ধ?',
        options: [
            'গভর্নর',
            'ফটোস্ট্যাট',
            'ঋণ',
            'ইস্টার্ন'
        ],
        correctIndex: 2,
        explanation: 'তৎসম শব্দে "ঋ"-কারের পর মূর্ধন্য "ণ" বসে, তাই "ঋণ" শুদ্ধ। বিদেশি শব্দে ণ-ত্ব বিধান প্রযোজ্য নয়।',
        source: '34th BCS Preliminary',
        updatedNote: 'বাংলা একাডেমি প্রমিত বাংলা বানানের নিয়ম অনুযায়ী আধুনিক অভিধানে বিদেশি শব্দে সর্বত্র "ন" এবং "স" ব্যবহৃত হয় (যেমন: গভর্নর, ফটোস্ট্যাট, ইস্টার্ন—এগুলোও বিদেশি বানানরীতি অনুযায়ী প্রচলিত; তবে ণ-ত্ব বিধান প্রযোজ্য তৎসম শব্দ হলো "ঋণ")।'
    },
    {
        id: 'q_bn_35_09',
        subjectId: 'bangla',
        bcsBatch: '35th BCS',
        batchGroup: '35th-44th',
        question: 'মুক্তিযুদ্ধভিত্তিক উপন্যাস "আগুনের পরশমণি"-র রচয়িতা কে?',
        options: [
            'শওকত ওসমান',
            'সৈয়দ শামসুল হক',
            'হুমায়ূন আহমেদ',
            'আনোয়ার পাশা'
        ],
        correctIndex: 2,
        explanation: '"আগুনের পরশমণি" ১৯৮৬ সালে প্রকাশিত হুমায়ূন আহমেদের একটি বিখ্যাত মুক্তিযুদ্ধভিত্তিক উপন্যাস।',
        source: '35th BCS Preliminary'
    },
    {
        id: 'q_bn_37_10',
        subjectId: 'bangla',
        bcsBatch: '37th BCS',
        batchGroup: '35th-44th',
        question: '"সূর্য" শব্দের সমার্থক শব্দ নয় কোনটি?',
        options: [
            'সবিতা',
            'বিভাবসু',
            'শশাঙ্ক',
            'তপন'
        ],
        correctIndex: 2,
        explanation: '"শশাঙ্ক" হলো চাঁদ বা চন্দ্রের সমার্থক শব্দ। সবিতা, বিভাবসু ও তপন সূর্যের প্রতিশব্দ।',
        source: '37th BCS Preliminary'
    },
    {
        id: 'q_bn_38_11',
        subjectId: 'bangla',
        bcsBatch: '38th BCS',
        batchGroup: '35th-44th',
        question: '"নবান্ন" শব্দটি কোন প্রক্রিয়ায় গঠিত?',
        options: [
            'সন্ধি',
            'সমাস',
            'প্রত্যয়',
            'উপসর্গ'
        ],
        correctIndex: 0,
        explanation: 'নব + অন্ন = নবান্ন (স্বরসন্ধি: অ + অ = আ)। পাশাপাশি অর্থের দিক থেকে এটি কর্মধারয় সমাসও বটে, তবে ব্যাকরণগত রূপটি মূলত স্বরসন্ধিজাত।',
        source: '38th BCS Preliminary'
    },
    {
        id: 'q_bn_40_12',
        subjectId: 'bangla',
        bcsBatch: '40th BCS',
        batchGroup: '35th-44th',
        question: 'বাংলা সাহিত্যে "ছন্দের জাদুকর" নামে পরিচিত কে?',
        options: [
            'কাজী নজরুল ইসলাম',
            'সত্যেন্দ্রনাথ দত্ত',
            'সুধীন্দ্রনাথ দত্ত',
            'মোহিতলাল মজুমদার'
        ],
        correctIndex: 1,
        explanation: 'বিচিত্র ও শ্রুতিমধুর ছন্দ নির্মাণের জন্য রবীন্দ্রনাথ ঠাকুর কবি সত্যেন্দ্রনাথ দত্তকে "ছন্দের জাদুকর" উপাধিতে ভূষিত করেন।',
        source: '40th BCS Preliminary'
    },
    {
        id: 'q_bn_41_13',
        subjectId: 'bangla',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: '"সাঁকো" শব্দটির উৎস ভাষা কোনটি?',
        options: [
            'সংস্কৃত',
            'তদ্ভব',
            'দেশি',
            'ফারসি'
        ],
        correctIndex: 1,
        explanation: 'সংস্কৃত "সংক্রম" > প্রাকৃত "সংকঅ" > বাংলা "সাঁকো" — এটি একটি তদ্ভব শব্দ।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_bn_43_14',
        subjectId: 'bangla',
        bcsBatch: '43rd BCS',
        batchGroup: '35th-44th',
        question: 'অবনীন্দ্রনাথ ঠাকুরের "অবসরের গান" কিংবা "খাপছাড়া" কার রচনা? ("খাপছাড়া" গ্রন্থটির রচয়িতা কে?)',
        options: [
            'সুকুমার রায়',
            'রবীন্দ্রনাথ ঠাকুর',
            'অবনীন্দ্রনাথ ঠাকুর',
            'উপেন্দ্রকিশোর রায়চৌধুরী'
        ],
        correctIndex: 1,
        explanation: '"খাপছাড়া" (১৯৩৭) রবীন্দ্রনাথ ঠাকুর রচিত একটি বিখ্যাত ছড়া ও কৌতুককাব্য।',
        source: '43rd BCS Preliminary'
    },
    {
        id: 'q_bn_44_15',
        subjectId: 'bangla',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'কোন গ্রন্থটি ঢাকা থেকে প্রকাশিত বাংলা ভাষার প্রথম মৌলিক নাটক হিসেবে স্বীকৃত?',
        options: [
            'কুলীনকুলসর্বস্ব',
            'নীলদর্পণ',
            'কৃষ্ণকুমারী',
            'জমিদার দর্পণ'
        ],
        correctIndex: 1,
        explanation: 'দীনবন্ধু মিত্রের "নীলদর্পণ" (১৮৬০) ঢাকা (বাংলা প্রেস) থেকে প্রকাশিত প্রথম বাংলা নাটক। (বাংলা ভাষার প্রথম মৌলিক নাটক "ভদ্রার্জুন" বা "কুলীনকুলসর্বস্ব" কলকাতা থেকে প্রকাশিত হয়)।',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_bn_45_16',
        subjectId: 'bangla',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: '"ডাক্তারখানা" মিশ্র শব্দটি কোন কোন ভাষার শব্দযোগে গঠিত?',
        options: [
            'ইংরেজি + বাংলা',
            'ইংরেজি + ফারসি',
            'আরবি + ফারসি',
            'পর্তুগিজ + ফারসি'
        ],
        correctIndex: 1,
        explanation: '"ডাক্তার" (ইংরেজি Doctor) + "খানা" (ফারসি প্রত্যয়/শব্দ) = ডাক্তারখানা।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_bn_46_17',
        subjectId: 'bangla',
        bcsBatch: '46th BCS',
        batchGroup: '45th-50th',
        question: 'চর্যাপদের কোন পদটি খণ্ডিত বা আংশিকভাবে পাওয়া গেছে?',
        options: [
            '২৩ নং পদ',
            '২৪ নং পদ',
            '২৫ নং পদ',
            '৪৮ নং পদ'
        ],
        correctIndex: 0,
        explanation: 'চর্যাপদের মোট ৫০টি পদের মধ্যে ২৪, ২৫ ও ৪৮ নং পদ সম্পূর্ণ পাওয়া যায়নি; ২৩ নং পদটির মাত্র ৬টি চরণ (খণ্ডিত) পাওয়া গেছে।',
        source: '46th BCS Standard'
    },
    {
        id: 'q_bn_48_18',
        subjectId: 'bangla',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'আধুনিক প্রমিত বাংলা বানান অনুযায়ী নিচের কোন গুচ্ছের সব বানানই শুদ্ধ?',
        options: [
            'সমীচীন, মনীষী, পিপীলিকা',
            'সমীচিন, মনীষি, পিপীলিকা',
            'সমীচীন, মনিষী, পিপিীলিকা',
            'সমীচিন, মনীষী, পিপিলিকা'
        ],
        correctIndex: 0,
        explanation: 'বাংলা একাডেমির আধুনিক অভিধান অনুযায়ী "সমীচীন" (ঈ-ঈ), "মনীষী" (ঈ-ঈ) এবং "পিপীলিকা" (ই-ঈ-ই) বানান তিনটিই শুদ্ধ।',
        source: '47th–50th BCS Updated Bank',
        updatedNote: 'বাংলা একাডেমি আধুনিক বাংলা অভিধান (পরিমার্জিত সংস্করণ) অনুযায়ী প্রমিত বানান যাচাইকৃত।'
    },
    // ================= ENGLISH LANGUAGE & LITERATURE (16 Questions: 10th–50th BCS) =================
    {
        id: 'q_en_10_01',
        subjectId: 'english',
        bcsBatch: '10th BCS',
        batchGroup: '10th-34th',
        question: 'Who is the author of "A Farewell to Arms"?',
        options: [
            'T. S. Eliot',
            'Ernest Hemingway',
            'F. Scott Fitzgerald',
            'William Faulkner'
        ],
        correctIndex: 1,
        explanation: 'Ernest Hemingway published "A Farewell to Arms" in 1929, drawing on his World War I experiences on the Italian front.',
        source: '10th–12th BCS Classic'
    },
    {
        id: 'q_en_14_02',
        subjectId: 'english',
        bcsBatch: '14th BCS',
        batchGroup: '10th-34th',
        question: 'What is the synonym of "Competent"?',
        options: [
            'Circumspect',
            'Capable',
            'Discrete',
            'Prudent'
        ],
        correctIndex: 1,
        explanation: '"Competent" means having the necessary ability, knowledge, or skill to do something successfully—synonymous with "Capable".',
        source: '14th BCS Preliminary'
    },
    {
        id: 'q_en_17_03',
        subjectId: 'english',
        bcsBatch: '17th BCS',
        batchGroup: '10th-34th',
        question: 'The idiom "A bolt from the blue" means:',
        options: [
            'A sudden unexpected event',
            'A heavy thunderstorm',
            'A well-planned strategy',
            'An act of betrayal'
        ],
        correctIndex: 0,
        explanation: '"A bolt from the blue" refers to a complete surprise or unexpected shock, like lightning out of a clear sky.',
        source: '17th–28th BCS Archive'
    },
    {
        id: 'q_en_21_04',
        subjectId: 'english',
        bcsBatch: '21st BCS',
        batchGroup: '10th-34th',
        question: 'Choose the correct passive form of: "Who taught you English?"',
        options: [
            'By whom you were taught English?',
            'By whom were you taught English?',
            'Whom were you taught English by?',
            'By whom was English taught to you?'
        ],
        correctIndex: 1,
        explanation: 'Interrogative sentences beginning with "Who" transform to "By whom + auxiliary verb + subject + past participle".',
        source: '21st BCS Preliminary'
    },
    {
        id: 'q_en_27_05',
        subjectId: 'english',
        bcsBatch: '27th BCS',
        batchGroup: '10th-34th',
        question: 'Who is known as the "Poet of Nature" in English Literature?',
        options: [
            'John Keats',
            'P. B. Shelley',
            'William Wordsworth',
            'S. T. Coleridge'
        ],
        correctIndex: 2,
        explanation: 'William Wordsworth is celebrated as the Poet of Nature for poems like "Tintern Abbey" and "The Daffodils".',
        source: '27th BCS Preliminary'
    },
    {
        id: 'q_en_31_06',
        subjectId: 'english',
        bcsBatch: '31st BCS',
        batchGroup: '10th-34th',
        question: 'Select the correctly spelled word:',
        options: [
            'Accomodation',
            'Acommodation',
            'Accommodation',
            'Acomodation'
        ],
        correctIndex: 2,
        explanation: '"Accommodation" is spelled with double "c" and double "m".',
        source: '31st BCS Preliminary'
    },
    {
        id: 'q_en_35_07',
        subjectId: 'english',
        bcsBatch: '35th BCS',
        batchGroup: '35th-44th',
        question: 'Who wrote the poem "Ode on a Grecian Urn"?',
        options: [
            'P. B. Shelley',
            'S. T. Coleridge',
            'John Keats',
            'Lord Byron'
        ],
        correctIndex: 2,
        explanation: '"Ode on a Grecian Urn" (1819) is one of John Keats\'s Great Odes, ending with "Beauty is truth, truth beauty".',
        source: '35th BCS Preliminary'
    },
    {
        id: 'q_en_37_08',
        subjectId: 'english',
        bcsBatch: '37th BCS',
        batchGroup: '35th-44th',
        question: 'Which sentence uses the subjunctive mood correctly?',
        options: [
            'It is essential that he submits the report today.',
            'It is essential that he submit the report today.',
            'It is essential that he submitted the report today.',
            'It is essential that he will submit the report today.'
        ],
        correctIndex: 1,
        explanation: 'After expressions of urgency or necessity ("It is essential that..."), the mandative subjunctive takes the base verb ("submit").',
        source: '37th BCS Grammar'
    },
    {
        id: 'q_en_39_09',
        subjectId: 'english',
        bcsBatch: '39th BCS',
        batchGroup: '35th-44th',
        question: 'What is the noun form of the word "Brief"?',
        options: [
            'Briefly',
            'Brevity',
            'Briefing',
            'Abridge'
        ],
        correctIndex: 1,
        explanation: '"Brevity" is the abstract noun meaning concise and exact use of words (e.g., "Brevity is the soul of wit").',
        source: '39th BCS Preliminary'
    },
    {
        id: 'q_en_41_10',
        subjectId: 'english',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'Who is the author of the dystopian novel "1984"?',
        options: [
            'Aldous Huxley',
            'George Orwell',
            'H. G. Wells',
            'William Golding'
        ],
        correctIndex: 1,
        explanation: 'George Orwell (Eric Arthur Blair) wrote "Nineteen Eighty-Four" (1949).',
        source: '41st BCS Literature'
    },
    {
        id: 'q_en_43_11',
        subjectId: 'english',
        bcsBatch: '43rd BCS',
        batchGroup: '35th-44th',
        question: 'Identify the figure of speech in: "The righteous shall flourish as the palm tree."',
        options: [
            'Metaphor',
            'Simile',
            'Personification',
            'Oxymoron'
        ],
        correctIndex: 1,
        explanation: 'Because the comparison explicitly uses "as", it is a Simile.',
        source: '43rd BCS Preliminary'
    },
    {
        id: 'q_en_44_12',
        subjectId: 'english',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'Which Shakespearean play has the character "Shylock"?',
        options: [
            'Othello',
            'The Tempest',
            'The Merchant of Venice',
            'King Lear'
        ],
        correctIndex: 2,
        explanation: 'Shylock is the famous moneylender in William Shakespeare\'s "The Merchant of Venice".',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_en_45_13',
        subjectId: 'english',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: 'Choose the right preposition: "He is devoid ___ common sense."',
        options: [
            'from',
            'with',
            'of',
            'in'
        ],
        correctIndex: 2,
        explanation: '"Devoid" is always followed by the preposition "of" (devoid of = lacking).',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_en_46_14',
        subjectId: 'english',
        bcsBatch: '46th BCS',
        batchGroup: '45th-50th',
        question: 'Fill in the blank: "No sooner had he arrived ___ the meeting began."',
        options: [
            'when',
            'than',
            'then',
            'before'
        ],
        correctIndex: 1,
        explanation: 'The correlative conjunction pair is "No sooner ... than" (whereas "Hardly/Scarcely ... when").',
        source: '46th BCS Grammar'
    },
    {
        id: 'q_en_47_15',
        subjectId: 'english',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'Which sentence is grammatically correct regarding conditional inversion?',
        options: [
            'Had I known the truth, I would inform you.',
            'Had I known the truth, I would have informed you.',
            'If I would have known the truth, I would inform you.',
            'Were I known the truth, I would have informed you.'
        ],
        correctIndex: 1,
        explanation: 'Third conditional inversion uses "Had + subject + past participle, subject + would have + past participle".',
        source: '47th–50th BCS Updated Bank'
    },
    {
        id: 'q_en_49_16',
        subjectId: 'english',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'Which Nobel Laureate in Literature wrote "The Old Man and the Sea"?',
        options: [
            'John Steinbeck',
            'Ernest Hemingway',
            'William Faulkner',
            'Albert Camus'
        ],
        correctIndex: 1,
        explanation: 'Ernest Hemingway won the 1954 Nobel Prize in Literature, with "The Old Man and the Sea" (1952) cited as a major achievement.',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= BANGLADESH AFFAIRS (16 Questions: 10th–50th BCS) =================
    {
        id: 'q_bd_10_01',
        subjectId: 'bangladesh',
        bcsBatch: '10th BCS',
        batchGroup: '10th-34th',
        question: 'বাংলাদেশের মোট প্রশাসনিক বিভাগ কয়টি? (১০ম বিসিএসে উত্তর ছিল ৪টি — হালনাগাদ উত্তর)',
        options: [
            '৬টি',
            '৭টি',
            '৮টি',
            '৯টি'
        ],
        correctIndex: 2,
        explanation: 'বাংলাদেশে বর্তমানে মোট ৮টি প্রশাসনিক বিভাগ রয়েছে: ঢাকা, চট্টগ্রাম, রাজশাহী, খুলনা, বরিশাল, সিলেট, রংপুর এবং ময়মনসিংহ।',
        source: '10th BCS (Updated Answer)',
        updatedNote: '১০ম বিসিএসের সময় বিভাগ ছিল ৪টি; পরে ১৯৯৩ (বরিশাল), ১৯৯৫ (সিলেট), ২০১০ (রংপুর) এবং ২০১৫ সালে ময়মনসিংহ বিভাগ গঠিত হওয়ায় বর্তমানে মোট বিভাগ ৮টি।'
    },
    {
        id: 'q_bd_11_02',
        subjectId: 'bangladesh',
        bcsBatch: '11th BCS',
        batchGroup: '10th-34th',
        question: 'বাংলাদেশের জাতীয় সংসদের মোট আসন সংখ্যা কতটি? (সংরক্ষিত নারী আসনসহ হালনাগাদ)',
        options: [
            '৩০০টি',
            '৩৩০টি',
            '৩৪৫টি',
            '৩৫০টি'
        ],
        correctIndex: 3,
        explanation: '৩০০টি সাধারণ নির্বাচিত আসন এবং ৫০টি সংরক্ষিত মহিলা আসনসহ জাতীয় সংসদের মোট আসন সংখ্যা ৩৫০টি।',
        source: '11th BCS (Updated Answer)',
        updatedNote: 'পুরোনো বিসিএস প্রশ্নে সংরক্ষিত আসন ৩০/৪৫ থাকায় মোট আসন ৩৩০/৩৪৫ ছিল; পঞ্চদশ সংশোধনী (২০১১)-এর পর সংরক্ষিত আসন ৫০টি হওয়ায় হালনাগাদ উত্তর ৩৫০টি।'
    },
    {
        id: 'q_bd_16_03',
        subjectId: 'bangladesh',
        bcsBatch: '16th BCS',
        batchGroup: '10th-34th',
        question: 'প্রাচীন বাংলার কোন জনপদটি বর্তমানে বগুড়া ও রাজশাহী অঞ্চল নিয়ে গঠিত ছিল?',
        options: [
            'সমতট',
            'পুণ্ড্রবর্ধন',
            'হরিকেল',
            'গৌড়'
        ],
        correctIndex: 1,
        explanation: 'পুণ্ড্র বা পুণ্ড্রবর্ধন ছিল প্রাচীন বাংলার সবচেয়ে প্রাচীন ও সমৃদ্ধ জনপদ, যার রাজধানী ছিল পুণ্ড্রনগর (বর্তমান মহাস্থানগড়, বগুড়া)।',
        source: '16th BCS Preliminary'
    },
    {
        id: 'q_bd_20_04',
        subjectId: 'bangladesh',
        bcsBatch: '20th BCS',
        batchGroup: '10th-34th',
        question: 'ঐতিহাসিক ছয় দফা কর্মসূচি কবে ও কোথায় প্রথম উত্থাপন করা হয়?',
        options: [
            '৫ ফেব্রুয়ারি ১৯৬৬, লাহোর',
            '২৩ মার্চ ১৯৬৬, লাহোর',
            '৭ জুন ১৯৬৬, ঢাকা',
            '২১ ফেব্রুয়ারি ১৯৬৬, করাচি'
        ],
        correctIndex: 0,
        explanation: '১৯৬৬ সালের ৫-৬ ফেব্রুয়ারি লাহোরে বিরোধী দলগুলোর সম্মেলনে বঙ্গবন্ধু শেখ মুজিবুর রহমান ৬ দফা দাবি পেশ করেন এবং ২৩ মার্চ তা আনুষ্ঠানিকভাবে প্রকাশিত হয়।',
        source: '20th BCS Preliminary'
    },
    {
        id: 'q_bd_24_05',
        subjectId: 'bangladesh',
        bcsBatch: '24th BCS',
        batchGroup: '10th-34th',
        question: 'মুজিবনগর সরকার কোন তারিখে শপথ গ্রহণ করে?',
        options: [
            '১০ এপ্রিল ১৯৭১',
            '১৭ এপ্রিল ১৯৭১',
            '২৬ মার্চ ১৯৭১',
            '১৪ এপ্রিল ১৯৭১'
        ],
        correctIndex: 1,
        explanation: 'মুজিবনগর সরকার গঠিত হয় ১০ এপ্রিল ১৯৭১ এবং মেহেরপুরের বৈদ্যনাথতলায় শপথ গ্রহণ করে ১৭ এপ্রিল ১৯৭১।',
        source: '24th BCS Preliminary'
    },
    {
        id: 'q_bd_28_06',
        subjectId: 'bangladesh',
        bcsBatch: '28th BCS',
        batchGroup: '10th-34th',
        question: 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে "সকল নাগরিক আইনের দৃষ্টিতে সমান" বলা হয়েছে?',
        options: [
            'অনুচ্ছেদ ২৬',
            'অনুচ্ছেদ ২৭',
            'অনুচ্ছেদ ২৮',
            'অনুচ্ছেদ ৩১'
        ],
        correctIndex: 1,
        explanation: 'বাংলাদেশের সংবিধানের ২৭ নং অনুচ্ছেদে আইনের দৃষ্টিতে সমতার মৌলিক অধিকার নিশ্চিত করা হয়েছে।',
        source: '28th BCS Preliminary'
    },
    {
        id: 'q_bd_33_07',
        subjectId: 'bangladesh',
        bcsBatch: '33rd BCS',
        batchGroup: '10th-34th',
        question: '১৯৭১ সালের মহান মুক্তিযুদ্ধে ঢাকা শহর কোন সেক্টরের অধীনে ছিল?',
        options: [
            '১ নং সেক্টর',
            '২ নং সেক্টর',
            '৩ নং সেক্টর',
            '১১ নং সেক্টর'
        ],
        correctIndex: 1,
        explanation: 'ঢাকা, কুমিল্লা, ফরিদপুর ও নোয়াখালীর অংশবিশেষ নিয়ে গঠিত ২ নং সেক্টরের কমান্ডার ছিলেন মেজর খালেদ মোশাররফ এবং মেজর এ টি এম হায়দার।',
        source: '33rd BCS Preliminary'
    },
    {
        id: 'q_bd_36_08',
        subjectId: 'bangladesh',
        bcsBatch: '36th BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশের প্রথম অস্থায়ী সংবিধান আদেশ কে জারি করেন?',
        options: [
            'বিচারপতি আবু সাঈদ চৌধুরী',
            'তাজউদ্দীন আহমদ',
            'শেখ মুজিবুর রহমান',
            'সৈয়দ নজরুল ইসলাম'
        ],
        correctIndex: 2,
        explanation: '১৯৭২ সালের ১১ জানুয়ারি রাষ্ট্রপতি হিসেবে শেখ মুজিবুর রহমান বাংলাদেশের অস্থায়ী সংবিধান আদেশ জারি করেন।',
        source: '36th BCS Preliminary'
    },
    {
        id: 'q_bd_38_09',
        subjectId: 'bangladesh',
        bcsBatch: '38th BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশ সংবিধানের কোন সংশোধনীর মাধ্যমে তত্ত্বাবধায়ক সরকার ব্যবস্থা বাতিল করা হয়েছিল?',
        options: [
            'ত্রয়োদশ সংশোধনী',
            'চতুর্দশ সংশোধনী',
            'পঞ্চদশ সংশোধনী',
            'ষোড়শ সংশোধনী'
        ],
        correctIndex: 2,
        explanation: '২০১১ সালের পঞ্চদশ সংশোধনীর মাধ্যমে তত্ত্বাবধায়ক সরকার ব্যবস্থা বাতিল করা হয় (যদিও ২০২৪-২৫ সালের সুপ্রিম কোর্টের রায়ে পঞ্চদশ সংশোধনীর সংশ্লিষ্ট ধারা নিয়ে নতুন আইনি পর্যালোচনা হয়েছে)।',
        source: '38th BCS (Updated Legal Context)',
        updatedNote: 'হালনাগাদ তথ্য: ১৭ ডিসেম্বর ২০২৪ হাইকোর্টের রায়ে পঞ্চদশ সংশোধনীর নির্দলীয় তত্ত্বাবধায়ক সরকার ব্যবস্থা বাতিল সংক্রান্ত অংশ অসাংবিধানিক ঘোষিত হয়েছে।'
    },
    {
        id: 'q_bd_41_10',
        subjectId: 'bangladesh',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'মুক্তিযুদ্ধে অবদানের জন্য বাংলাদেশের সর্বোচ্চ রাষ্ট্রীয় খেতাব "বীরশ্রেষ্ঠ" কতজন পেয়েছেন?',
        options: [
            '৫ জন',
            '৭ জন',
            '৬৮ জন',
            '১৭৫ জন'
        ],
        correctIndex: 1,
        explanation: '৭ জন বীরশ্রেষ্ঠ, ৬৮ জন বীর উত্তম, ১৭৫ জন বীর বিক্রম এবং ৪২৬ জন বীর প্রতীক — মোট ৬৭৬ জন খেতাবপ্রাপ্ত মুক্তিযোদ্ধা।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_bd_43_11',
        subjectId: 'bangladesh',
        bcsBatch: '43rd BCS',
        batchGroup: '35th-44th',
        question: 'পদ্মা বহুমুখী সেতুর মূল দৈর্ঘ্য কত কিলোমিটার?',
        options: [
            '৫.১৫ কিমি',
            '৬.১৫ কিমি',
            '৬.৫০ কিমি',
            '৭.১৫ কিমি'
        ],
        correctIndex: 1,
        explanation: 'মূল পদ্মা সেতুর দৈর্ঘ্য ৬.১৫ কিলোমিটার এবং প্রস্থ ১৮.১০ মিটার; এটি ২৫ জুন ২০২২ তারিখে উদ্বোধন করা হয়।',
        source: '43rd BCS Preliminary'
    },
    {
        id: 'q_bd_44_12',
        subjectId: 'bangladesh',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশের বর্তমান সংবিধানে মোট কয়টি তফসিল রয়েছে?',
        options: [
            '৪টি',
            '৫টি',
            '৭টি',
            '৯টি'
        ],
        correctIndex: 2,
        explanation: '১৯৭২ সালের মূল সংবিধানে তফসিল ছিল ৪টি; পঞ্চদশ সংশোধনীর মাধ্যমে ৫ম, ৬ষ্ঠ ও ৭ম তফসিল যুক্ত হওয়ায় বর্তমানে মোট ৭টি তফসিল রয়েছে।',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_bd_45_13',
        subjectId: 'bangladesh',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: 'বাংলাদেশে প্রথম মেট্রোরেল (MRT Line-6) কবে উদ্বোধন করা হয়?',
        options: [
            '২৮ ডিসেম্বর ২০২২',
            '১৬ ডিসেম্বর ২০২২',
            '২৬ মার্চ ২০২৩',
            '২৫ জুন ২০২২'
        ],
        correctIndex: 0,
        explanation: 'উত্তরা উত্তর থেকে আগারগাঁও অংশের মাধ্যমে ২৮ ডিসেম্বর ২০২২ তারিখে বাংলাদেশের প্রথম মেট্রোরেল (MRT Line-6) উদ্বোধন করা হয়।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_bd_46_14',
        subjectId: 'bangladesh',
        bcsBatch: '46th BCS',
        batchGroup: '45th-50th',
        question: 'ইউনেস্কো কত সালে ২১শে ফেব্রুয়ারিকে "আন্তর্জাতিক মাতৃভাষা দিবস" হিসেবে ঘোষণা করে?',
        options: [
            '১৭ নভেম্বর ১৯৯৯',
            '২১ ফেব্রুয়ারি ২০০০',
            '১৭ নভেম্বর ১৯৯৮',
            '১৬ ডিসেম্বর ১৯৯৯'
        ],
        correctIndex: 0,
        explanation: '১৯৯৯ সালের ১৭ নভেম্বর প্যারিসে ইউনেস্কোর ৩০তম সাধারণ সম্মেলনে ২১শে ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস ঘোষণা করা হয় এবং ২০০০ সালের ২১ ফেব্রুয়ারি প্রথম বিশ্বব্যাপী পালিত হয়।',
        source: '46th BCS Standard'
    },
    {
        id: 'q_bd_47_15',
        subjectId: 'bangladesh',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'জনশুমারি ও গৃহগণনা ২০২২ (চূড়ান্ত প্রতিবেদন) অনুযায়ী বাংলাদেশের সাক্ষরতার হার (৭ বছর ও তদূর্ধ্ব) কত?',
        options: [
            '৬৯.৪০%',
            '৭৪.৮০%',
            '৭৬.০৮%',
            '৮১.২০%'
        ],
        correctIndex: 2,
        explanation: 'BBS জনশুমারি ও গৃহগণনা ২০২২-এর চূড়ান্ত প্রতিবেদন অনুযায়ী ৭ বছর ও তদূর্ধ্ব জনগোষ্ঠীর সাক্ষরতার হার ৭৬.০৮% (প্রাথমিক প্রতিবেদনে ছিল ৭৪.৬৬%)।',
        source: '47th–50th BCS Updated Bank',
        updatedNote: 'চূড়ান্ত জনশুমারি প্রতিবেদন অনুসারে হালনাগাদ পরিসংখ্যান যুক্ত করা হয়েছে।'
    },
    {
        id: 'q_bd_50_16',
        subjectId: 'bangladesh',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'চট্টগ্রামের কর্ণফুলী নদীর তলদেশে নির্মিত "কর্ণফুলী টানেল"-এর মূল টানেলের দৈর্ঘ্য কত?',
        options: [
            '২.৪০ কিমি',
            '৩.৩২ কিমি',
            '৪.১৫ কিমি',
            '৫.৩০ কিমি'
        ],
        correctIndex: 1,
        explanation: 'দক্ষিণ এশিয়ার প্রথম নদীর তলদেশের সড়ক টানেল (কর্ণফুলী টানেল) ২৮ অক্টোবর ২০২৩ উদ্বোধন করা হয়, যার মূল টানেলের দৈর্ঘ্য ৩.৩২ কিলোমিটার।',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= INTERNATIONAL AFFAIRS (14 Questions: 10th–50th BCS) =================
    {
        id: 'q_ia_10_01',
        subjectId: 'international',
        bcsBatch: '10th BCS',
        batchGroup: '10th-34th',
        question: 'জাতিসংঘের বর্তমান সদস্য রাষ্ট্র কয়টি? (পুরোনো বিসিএসে ১৫৯/১৯১/১৯২ ছিল — হালনাগাদ উত্তর)',
        options: [
            '১৯০টি',
            '১৯২টি',
            '১৯৩টি',
            '১৯৫টি'
        ],
        correctIndex: 2,
        explanation: '২০১১ সালের ১৪ জুলাই দক্ষিণ সুদান ১৯৩তম সদস্য হিসেবে যোগদানের পর থেকে জাতিসংঘের বর্তমান সদস্য রাষ্ট্র ১৯৩টি।',
        source: '10th–29th BCS (Updated Answer)',
        updatedNote: '১৯৯০-এর দশকের বিসিএস প্রশ্নে উত্তর ১৫৯ বা ১৮৫ ছিল; হালনাগাদ স্থায়ী উত্তর ১৯৩টি (সর্বশেষ সদস্য: দক্ষিণ সুদান)।'
    },
    {
        id: 'q_ia_13_02',
        subjectId: 'international',
        bcsBatch: '13th BCS',
        batchGroup: '10th-34th',
        question: 'ইউরোপীয় ইউনিয়নের (EU) বর্তমান সদস্য রাষ্ট্র কয়টি? (ব্রেক্সিট পরবর্তী হালনাগাদ)',
        options: [
            '১৫টি',
            '২৫টি',
            '২৭টি',
            '২৮টি'
        ],
        correctIndex: 2,
        explanation: '২০২০ সালের ৩১ জানুয়ারি যুক্তরাজ্য (Brexit) ইউরোপীয় ইউনিয়ন ত্যাগ করায় সদস্য সংখ্যা ২৮ থেকে কমে বর্তমানে ২৭টি হয়েছে।',
        source: '13th–35th BCS (Updated Answer)',
        updatedNote: 'পূর্বের বিসিএস বইগুলোতে উত্তর ২৮টি লেখা থাকত; ব্রেক্সিট-পরবর্তী হালনাগাদ উত্তর ২৭টি।'
    },
    {
        id: 'q_ia_19_03',
        subjectId: 'international',
        bcsBatch: '19th BCS',
        batchGroup: '10th-34th',
        question: 'আন্তর্জাতিক বিচার আদালত (ICJ)-এর সদর দপ্তর কোথায় অবস্থিত?',
        options: [
            'জেনেভা, সুইজারল্যান্ড',
            'নিউইয়র্ক, যুক্তরাষ্ট্র',
            'হেগ, নেদারল্যান্ডস',
            'ভিয়েনা, অস্ট্রিয়া'
        ],
        correctIndex: 2,
        explanation: 'জাতিসংঘের প্রধান ছয়টি অঙ্গসংগঠনের মধ্যে কেবল International Court of Justice (ICJ)-এর সদর দপ্তর নেদারল্যান্ডসের হেগ (Peace Palace) শহরে অবস্থিত।',
        source: '19th BCS Preliminary'
    },
    {
        id: 'q_ia_23_04',
        subjectId: 'international',
        bcsBatch: '23rd BCS',
        batchGroup: '10th-34th',
        question: 'ওয়েস্টফেলিয়া শান্তি চুক্তি (Treaty of Westphalia) কত সালে স্বাক্ষরিত হয়?',
        options: [
            '১৬৪৮ সালে',
            '১৭৮৯ সালে',
            '১৮১৫ সালে',
            '১৯১৯ সালে'
        ],
        correctIndex: 0,
        explanation: '১৬৪৮ সালের ওয়েস্টফেলিয়া চুক্তির মাধ্যমে ৩০ বছরের যুদ্ধের অবসান ঘটে এবং আধুনিক সার্বভৌম জাতি-রাষ্ট্র ব্যবস্থার ভিত্তি স্থাপিত হয়।',
        source: '23rd BCS Preliminary'
    },
    {
        id: 'q_ia_29_05',
        subjectId: 'international',
        bcsBatch: '29th BCS',
        batchGroup: '10th-34th',
        question: 'জাতিসংঘের নিরাপত্তা পরিষদের স্থায়ী সদস্য রাষ্ট্র কয়টি?',
        options: [
            '৩টি',
            '৫টি',
            '৭টি',
            '১০টি'
        ],
        correctIndex: 1,
        explanation: 'নিরাপত্তা পরিষদের ১৫টি সদস্যের মধ্যে ৫টি স্থায়ী (যুক্তরাষ্ট্র, যুক্তরাজ্য, ফ্রান্স, রাশিয়া ও চীন) এবং ১০টি অস্থায়ী সদস্য।',
        source: '29th BCS Preliminary'
    },
    {
        id: 'q_ia_35_06',
        subjectId: 'international',
        bcsBatch: '35th BCS',
        batchGroup: '35th-44th',
        question: 'BIMSTEC-এর স্থায়ী সচিবালয় কোথায় অবস্থিত?',
        options: [
            'কাঠমান্ডু',
            'ব্যাংকক',
            'ঢাকা',
            'নয়াদিল্লি'
        ],
        correctIndex: 2,
        explanation: '২০১৪ সালের ১৩ সেপ্টেম্বর বাংলাদেশের রাজধানী ঢাকায় BIMSTEC-এর স্থায়ী সচিবালয় উদ্বোধন করা হয়।',
        source: '35th BCS Preliminary'
    },
    {
        id: 'q_ia_38_07',
        subjectId: 'international',
        bcsBatch: '38th BCS',
        batchGroup: '35th-44th',
        question: 'প্যারিস জলবায়ু চুক্তি (Paris Agreement) কোন COP সম্মেলনে গৃহীত হয়েছিল?',
        options: [
            'COP-15',
            'COP-21',
            'COP-26',
            'COP-28'
        ],
        correctIndex: 1,
        explanation: '২০১৫ সালের ডিসেম্বরে প্যারিসে অনুষ্ঠিত COP-21 সম্মেলনে প্যারিস জলবায়ু চুক্তি গৃহীত হয়।',
        source: '38th BCS Preliminary'
    },
    {
        id: 'q_ia_40_08',
        subjectId: 'international',
        bcsBatch: '40th BCS',
        batchGroup: '35th-44th',
        question: 'দক্ষিণ চীন সাগরের কোন দ্বীপপুঞ্জ নিয়ে চীন ও প্রতিবেশী দেশগুলোর মধ্যে বিরোধ রয়েছে?',
        options: [
            'কুরিল দ্বীপপুঞ্জ',
            'স্প্র্যাটলি ও প্যারাসেল দ্বীপপুঞ্জ',
            'সেনকাকু দ্বীপপুঞ্জ',
            'ফকল্যান্ড দ্বীপপুঞ্জ'
        ],
        correctIndex: 1,
        explanation: 'স্প্র্যাটলি (Spratly) ও প্যারাসেল (Paracel) দ্বীপপুঞ্জ দক্ষিণ চীন সাগরে অবস্থিত অত্যন্ত গুরুত্বপূর্ণ ভূ-রাজনৈতিক বিরোধপূর্ণ অঞ্চল।',
        source: '40th BCS Preliminary'
    },
    {
        id: 'q_ia_42_09',
        subjectId: 'international',
        bcsBatch: '42nd BCS',
        batchGroup: '35th-44th',
        question: 'বিশ্ব বাণিজ্য সংস্থা (WTO) আনুষ্ঠানিকভাবে কবে যাত্রা শুরু করে?',
        options: [
            '১ জানুয়ারি ১৯৯৪',
            '১ জানুয়ারি ১৯৯৫',
            '১৫ এপ্রিল ১৯৯৪',
            '১ জুলাই ১৯৯৫'
        ],
        correctIndex: 1,
        explanation: '১৯৯৪ সালের মারাকেশ চুক্তির ধারাবাহিকতায় GATT-এর উত্তরসূরি হিসেবে ১ জানুয়ারি ১৯৯৫ তারিখে WTO আনুষ্ঠানিক যাত্রা শুরু করে।',
        source: '42nd BCS Preliminary'
    },
    {
        id: 'q_ia_44_10',
        subjectId: 'international',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'NATO-এর বর্তমান সদস্য রাষ্ট্র সংখ্যা কত? (সুইডেন ও ফিনল্যান্ড যোগদানের পর হালনাগাদ)',
        options: [
            '২৯টি',
            '৩০টি',
            '৩১টি',
            '৩২টি'
        ],
        correctIndex: 3,
        explanation: '২০২৩ সালে ফিনল্যান্ড (৩১তম) এবং ২০২৪ সালের ৭ মার্চ সুইডেন (৩২তম) যোগ দেওয়ায় NATO-এর বর্তমান সদস্য সংখ্যা ৩২টি।',
        source: '44th BCS (Updated Answer)',
        updatedNote: 'পূর্ববর্তী প্রশ্নে উত্তর ৩০টি ছিল; ফিনল্যান্ড ও সুইডেনের অন্তর্ভুক্তির পর হালনাগাদ উত্তর ৩২টি।'
    },
    {
        id: 'q_ia_45_11',
        subjectId: 'international',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: 'কোন চুক্তির মাধ্যমে প্রথম বিশ্বযুদ্ধের আনুষ্ঠানিক সমাপ্তি ঘটে?',
        options: [
            'সেভ্রেস চুক্তি',
            'ভার্সাই চুক্তি (১৯১৯)',
            'ব্রেস্ট-লিটভস্ক চুক্তি',
            'লুসান চুক্তি'
        ],
        correctIndex: 1,
        explanation: '১৯১৯ সালের ২৮ জুন ফ্রান্সের ভার্সাই প্রাসাদে স্বাক্ষরিত ভার্সাই চুক্তির মাধ্যমে জার্মানি ও মিত্রশক্তির মধ্যকার প্রথম বিশ্বযুদ্ধের আনুষ্ঠানিক অবসান ঘটে।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_ia_46_12',
        subjectId: 'international',
        bcsBatch: '46th BCS',
        batchGroup: '45th-50th',
        question: 'ব্রিকস (BRICS) জোটের সম্প্রসারণ অনুযায়ী ২০২৪–২০২৫ সালে পূর্ণ সদস্য হিসেবে কারা যুক্ত হয়েছে?',
        options: [
            'মিশর, ইথিওপিয়া, ইরান, সংযুক্ত আরব আমিরাত ও ইন্দোনেশিয়া',
            'তুরস্ক, সৌদি আরব, পাকিস্তান ও থাইল্যান্ড',
            'আর্জেন্টিনা, মেক্সিকো ও নাইজেরিয়া',
            'জাপান, অস্ট্রেলিয়া ও কানাডা'
        ],
        correctIndex: 0,
        explanation: 'মূল ৫ দেশ (ব্রাজিল, রাশিয়া, ভারত, চীন, দক্ষিণ আফ্রিকা)-এর পাশাপাশি ২০২৪ সালে মিশর, ইথিওপিয়া, ইরান ও সংযুক্ত আরব আমিরাত এবং ২০২৫ সালের জানুয়ারিতে ইন্দোনেশিয়া পূর্ণ সদস্য হয়েছে।',
        source: '46th–50th BCS Updated Bank',
        updatedNote: 'আর্জেন্টিনা আমন্ত্রণ প্রত্যাখ্যান করায় এবং ২০২৫-এ ইন্দোনেশিয়া যুক্ত হওয়ায় হালনাগাদ সদস্য তালিকা আপডেট করা হয়েছে।'
    },
    {
        id: 'q_ia_48_13',
        subjectId: 'international',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'ম্যাকমোহন লাইন (McMahon Line) কোন দুটি দেশের মধ্যকার সীমান্তরেখা?',
        options: [
            'ভারত ও পাকিস্তান',
            'ভারত ও চীন',
            'পাকিস্তান ও আফগানিস্তান',
            'উত্তর ও দক্ষিণ কোরিয়া'
        ],
        correctIndex: 1,
        explanation: '১৯১৪ সালের সিমলা সম্মেলনে স্যার হেনরি ম্যাকমোহন ভারত (তৎকালীন ব্রিটিশ ভারত) ও চীনের (তিব্বত) মধ্যকার সীমান্তরেখা নির্ধারণ করেন।',
        source: '47th–50th BCS Updated Bank'
    },
    {
        id: 'q_ia_50_14',
        subjectId: 'international',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'আন্তর্জাতিক মুদ্রা তহবিল (IMF)-এর রিজার্ভ মুদ্রা "SDR" (Special Drawing Rights) বাস্কেটে মোট কয়টি মুদ্রা রয়েছে?',
        options: [
            '৪টি',
            '৫টি',
            '৬টি',
            '৭টি'
        ],
        correctIndex: 1,
        explanation: 'SDR বাস্কেটে ৫টি মুদ্রা রয়েছে: মার্কিন ডলার, ইউরো, চীনা রেনমিনবি (ইউয়ান), জাপানি ইয়েন এবং ব্রিটিশ পাউন্ড স্টার্লিং।',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= GEOGRAPHY, ENVIRONMENT & DISASTER (10 Questions: 10th–50th BCS) =================
    {
        id: 'q_geo_14_01',
        subjectId: 'geography',
        bcsBatch: '14th BCS',
        batchGroup: '10th-34th',
        question: 'বাংলাদেশের বৃহত্তম ব-দ্বীপ ও সুন্দরবন কোন ধরনের বনভূমি?',
        options: [
            'ক্রান্তীয় চিরহরিৎ বন',
            'ক্রান্তীয় পর্ণমোচী বন',
            'ম্যানগ্রোভ বা লবণাক্ত জলার বন',
            'তৃণভূমি বন'
        ],
        correctIndex: 2,
        explanation: 'সুন্দরবন বিশ্বের বৃহত্তম অখণ্ড ম্যানগ্রোভ বনভূমি, যা ১৯৯৭ সালে ইউনেস্কো বিশ্ব ঐতিহ্য হিসেবে স্বীকৃতি পায়।',
        source: '14th–26th BCS Archive'
    },
    {
        id: 'q_geo_25_02',
        subjectId: 'geography',
        bcsBatch: '25th BCS',
        batchGroup: '10th-34th',
        question: 'বাংলাদেশের প্রধান পাহাড়সমূহ কোন ভূতাত্ত্বিক যুগে গঠিত?',
        options: [
            'প্লাইস্টোসিন যুগ',
            'টার্শিয়ারি যুগ',
            'জুরাসিক যুগ',
            'সাম্প্রতিক কাল'
        ],
        correctIndex: 1,
        explanation: 'বাংলাদেশের দক্ষিণ-পূর্বাঞ্চল ও উত্তর-পূর্বাঞ্চলের পাহাড়সমূহ টার্শিয়ারি যুগে হিমালয় পর্বত উত্থানের সময় গঠিত হয়।',
        source: '25th BCS Preliminary'
    },
    {
        id: 'q_geo_32_03',
        subjectId: 'geography',
        bcsBatch: '32nd BCS',
        batchGroup: '10th-34th',
        question: 'যমুনা নদী কোন স্থানে পদ্মা নদীর সাথে মিলিত হয়েছে?',
        options: [
            'ভৈরব বাজার',
            'গোয়ালন্দ',
            'চাঁদপুর',
            'সিরাজগঞ্জ'
        ],
        correctIndex: 1,
        explanation: 'রাজবাড়ীর গোয়ালন্দের কাছে যমুনা ও পদ্মা মিলিত হয়েছে এবং চাঁদপুরে পদ্মা ও মেঘনা মিলিত হয়েছে।',
        source: '32nd BCS Preliminary'
    },
    {
        id: 'q_geo_36_04',
        subjectId: 'geography',
        bcsBatch: '36th BCS',
        batchGroup: '35th-44th',
        question: 'বায়ুমণ্ডলের কোন স্তরে ওজোন (O₃) স্তর অবস্থিত?',
        options: [
            'ট্রপোমণ্ডল',
            'স্ট্রাটোমণ্ডল',
            'মেসোমণ্ডল',
            'তাপমণ্ডল'
        ],
        correctIndex: 1,
        explanation: 'স্ট্রাটোমণ্ডল স্তরে ওজোন গ্যাস সূর্যের ক্ষতিকর অতিবেগুনি রশ্মি শোষণ করে জীবজগৎকে রক্ষা করে।',
        source: '36th BCS Preliminary'
    },
    {
        id: 'q_geo_39_05',
        subjectId: 'geography',
        bcsBatch: '39th BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশের কোন অঞ্চল ভূমিকম্পের "১ নং ঝুঁকিপূর্ণ বলয়" (Zone-1)-এর অন্তর্ভুক্ত?',
        options: [
            'খুলনা ও বরিশাল',
            'সিলেট ও ময়মনসিংহ',
            'রাজশাহী ও নাটোর',
            'পটুয়াখালী ও ভোলা'
        ],
        correctIndex: 1,
        explanation: 'সিলেট, ময়মনসিংহ ও উত্তর-পূর্বাঞ্চল বাংলাদেশের সর্বোচ্চ ভূমিকম্প ঝুঁকিপূর্ণ বলয়ে অবস্থিত।',
        source: '39th BCS Preliminary'
    },
    {
        id: 'q_geo_41_06',
        subjectId: 'geography',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশের মোট রামসার সাইট (Ramsar Site) বা আন্তর্জাতিক গুরুত্বসম্পন্ন জলাভূমি কয়টি?',
        options: [
            '১টি',
            '২টি',
            '৩টি',
            '৪টি'
        ],
        correctIndex: 1,
        explanation: 'বাংলাদেশে স্বীকৃত রামসার সাইট ২টি: সুন্দরবন (১৯৯২) এবং টাঙ্গুয়ার হাওর (২০০০)।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_geo_43_07',
        subjectId: 'geography',
        bcsBatch: '43rd BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশের সাথে ভারতের সীমান্তবর্তী জেলা কয়টি?',
        options: [
            '২৮টি',
            '৩০টি',
            '৩২টি',
            '৩টি'
        ],
        correctIndex: 1,
        explanation: 'বাংলাদেশের সীমান্তবর্তী মোট জেলা ৩২টি; এর মধ্যে ভারতের সাথে ৩০টি, মিয়ানমারের সাথে ৩টি (রাঙামাটি জেলা উভয় দেশের সাথেই সীমান্তযুক্ত)।',
        source: '43rd BCS Preliminary'
    },
    {
        id: 'q_geo_45_08',
        subjectId: 'geography',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: 'সেন্টমার্টিন দ্বীপ কোন ধরনের দ্বীপ?',
        options: [
            'ব-দ্বীপ',
            'আগ্নেয় দ্বীপ',
            'প্রবাল দ্বীপ',
            'পলল দ্বীপ'
        ],
        correctIndex: 2,
        explanation: 'কক্সবাজারের টেকনাফ উপকূল থেকে প্রায় ৯ কিমি দক্ষিণে অবস্থিত সেন্টমার্টিন বাংলাদেশের একমাত্র প্রবাল দ্বীপ (নারিকেল জিঞ্জিরা)।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_geo_46_09',
        subjectId: 'geography',
        bcsBatch: '46th BCS',
        batchGroup: '45th-50th',
        question: 'দুর্যোগ ব্যবস্থাপনা চক্রের (Disaster Management Cycle) কোন ধাপটি ক্ষয়ক্ষতি কমানোর দীর্ঘমেয়াদি পদক্ষেপ হিসেবে বিবেচিত?',
        options: [
            'প্রশমন (Mitigation)',
            'সাড়াদান (Response)',
            'পুনরুদ্ধার (Recovery)',
            'সতর্কতা (Warning)'
        ],
        correctIndex: 0,
        explanation: 'দুর্যোগ সংঘটনের পূর্বে ঝুঁকি ও ক্ষয়ক্ষতির মাত্রা স্থায়ীভাবে কমানোর প্রক্রিয়াকে প্রশমন (Mitigation) বলে।',
        source: '46th BCS Standard'
    },
    {
        id: 'q_geo_49_10',
        subjectId: 'geography',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'সুন্দরবন বাংলাদেশের মোট কতটি জেলার সাথে বিস্তৃত?',
        options: [
            '৩টি',
            '৪টি',
            '৫টি',
            '৬টি'
        ],
        correctIndex: 2,
        explanation: 'বাংলাদেশে সুন্দরবন ৫টি জেলার অন্তর্ভুক্ত: সাতক্ষীরা, খুলনা, বাগেরহাট, পিরোজপুর ও বরগুনা।',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= GENERAL SCIENCE (12 Questions: 10th–50th BCS) =================
    {
        id: 'q_sci_11_01',
        subjectId: 'science',
        bcsBatch: '11th BCS',
        batchGroup: '10th-34th',
        question: 'ভিটামিন "সি"-এর অভাবে নিচের কোন রোগটি হয়?',
        options: [
            'রিকেটস',
            'স্কার্ভি',
            'বেরিবেরি',
            'রাতকানা'
        ],
        correctIndex: 1,
        explanation: 'ভিটামিন সি (অ্যাসকরবিক অ্যাসিড)-এর অভাবে মাড়ি দিয়ে রক্ত পড়া ও স্কার্ভি রোগ হয়।',
        source: '11th–20th BCS Archive'
    },
    {
        id: 'q_sci_16_02',
        subjectId: 'science',
        bcsBatch: '16th BCS',
        batchGroup: '10th-34th',
        question: 'পিতল (Brass) কোন দুটি ধাতুর সংকর?',
        options: [
            'তামা ও টিন',
            'তামা ও দস্তা (জিংক)',
            'লোহা ও কার্বন',
            'দস্তা ও সিসা'
        ],
        correctIndex: 1,
        explanation: 'তামা (Cu) ও দস্তা (Zn)-এর সংকর ধাতু পিতল (Brass); তামা ও টিনের সংকর হলো ব্রোঞ্জ।',
        source: '16th BCS Preliminary'
    },
    {
        id: 'q_sci_22_03',
        subjectId: 'science',
        bcsBatch: '22nd BCS',
        batchGroup: '10th-34th',
        question: 'শব্দের বেগ কোন মাধ্যমে সবচেয়ে বেশি?',
        options: [
            'শূন্য মাধ্যম',
            'বায়বীয় মাধ্যম',
            'তরল মাধ্যম',
            'কঠিন মাধ্যম'
        ],
        correctIndex: 3,
        explanation: 'শব্দ যান্ত্রিক তরঙ্গ হওয়ায় কঠিন মাধ্যমে অণুগুলোর ঘনত্ব বেশি থাকায় বেগ সর্বোচ্চ হয় (শূন্য মাধ্যমে শব্দ চলে না)।',
        source: '22nd BCS Preliminary'
    },
    {
        id: 'q_sci_27_04',
        subjectId: 'science',
        bcsBatch: '27th BCS',
        batchGroup: '10th-34th',
        question: 'বৈদ্যুতিক ক্ষমতার (Electric Power) এসআই একক কী?',
        options: [
            'জুল',
            'ভোল্ট',
            'ওয়াট',
            'অ্যাম্পিয়ার'
        ],
        correctIndex: 2,
        explanation: 'ক্ষমতার এসআই একক ওয়াট (Watt = Joule/second)।',
        source: '27th BCS Preliminary'
    },
    {
        id: 'q_sci_31_05',
        subjectId: 'science',
        bcsBatch: '31st BCS',
        batchGroup: '10th-34th',
        question: 'কোন গ্রহের উপগ্রহ সংখ্যা বর্তমানে সবচেয়ে বেশি? (পুরোনো বইয়ে বৃহস্পতি ছিল — হালনাগাদ তথ্য)',
        options: [
            'বৃহস্পতি (Jupiter)',
            'শনি (Saturn)',
            'ইউরেনাস',
            'নেপচুন'
        ],
        correctIndex: 1,
        explanation: 'নাসার হালনাগাদ তালিকা অনুযায়ী শনি (Saturn) গ্রহের স্বীকৃত উপগ্রহ সংখ্যা ১৪৬টির বেশি (বৃহস্পতির ৯৫টি), যা সৌরজগতে সর্বাধিক।',
        source: '31st BCS (Updated Science)',
        updatedNote: 'পুরোনো বিসিএস গাইডে বৃহস্পতিকে সর্বাধিক উপগ্রহের গ্রহ বলা হতো; নতুন জ্যোতির্বিজ্ঞান আবিষ্কার অনুযায়ী হালনাগাদ উত্তর শনি (Saturn)।'
    },
    {
        id: 'q_sci_35_06',
        subjectId: 'science',
        bcsBatch: '35th BCS',
        batchGroup: '35th-44th',
        question: 'মানবদেহে রক্তের pH-এর স্বাভাবিক মাত্রা কত?',
        options: [
            '৫.৫ – ৬.০',
            '৬.৮ – ৭.০',
            '৭.৩৫ – ৭.৪৫',
            '৮.০ – ৮.৫'
        ],
        correctIndex: 2,
        explanation: 'মানবদেহের রক্ত সামান্য ক্ষারীয় এবং এর স্বাভাবিক pH মাত্রা ৭.৩৫ থেকে ৭.৪৫-এর মধ্যে থাকে।',
        source: '35th BCS Preliminary'
    },
    {
        id: 'q_sci_38_07',
        subjectId: 'science',
        bcsBatch: '38th BCS',
        batchGroup: '35th-44th',
        question: 'ইনসুলিন নিঃসৃত হয় মানবদেহের কোন গ্রন্থি থেকে?',
        options: [
            'যকৃৎ (Liver)',
            'অগ্ন্যাশয় (Pancreas)',
            'থাইরয়েড',
            'পিটুইটারি'
        ],
        correctIndex: 1,
        explanation: 'অগ্ন্যাশয়ের আইলেটস অব ল্যাঙ্গারহ্যান্স-এর বিটা কোষ থেকে ইনসুলিন হরমোন নিঃসৃত হয়, যা রক্তে গ্লুকোজ নিয়ন্ত্রণ করে।',
        source: '38th BCS Preliminary'
    },
    {
        id: 'q_sci_41_08',
        subjectId: 'science',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'আকাশ নীল দেখায় আলোর কোন ধর্মের কারণে?',
        options: [
            'প্রতিফলন',
            'প্রতিসরণ',
            'বিচ্ছুরণ ও বিক্ষেপণ (Scattering)',
            'ব্যতিচার'
        ],
        correctIndex: 2,
        explanation: 'র‍্যালে বিক্ষেপণ (Rayleigh Scattering) অনুযায়ী কম তরঙ্গদৈর্ঘ্যের নীল আলো বায়ুমণ্ডলের কণা দ্বারা বেশি বিক্ষিপ্ত হয়, তাই আকাশ নীল দেখায়।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_sci_44_09',
        subjectId: 'science',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'প্রাকৃতিক গ্যাসের প্রধান উপাদান কোনটি?',
        options: [
            'ইথেন',
            'প্রোপেন',
            'মিথেন',
            'বিউটেন'
        ],
        correctIndex: 2,
        explanation: 'বাংলাদেশের প্রাকৃতিক গ্যাসে প্রায় ৮০%–৯৫% মিথেন (CH₄) থাকে।',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_sci_45_10',
        subjectId: 'science',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: 'মানবদেহের কোন রক্তকণিকা রোগজীবাণু ধ্বংস করে দেহকে রক্ষা করে?',
        options: [
            'লোহিত রক্তকণিকা',
            'শ্বেত রক্তকণিকা (WBC)',
            'অণুচক্রিকা',
            'হিমোগ্লোবিন'
        ],
        correctIndex: 1,
        explanation: 'শ্বেত রক্তকণিকা (Leukocytes / WBC) ফ্যাগোসাইটোসিস ও অ্যান্টিবডি তৈরির মাধ্যমে রোগজীবাণু ধ্বংস করে।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_sci_47_11',
        subjectId: 'science',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'সৌরজগতের একমাত্র গ্রহ কোনটি যা পূর্ব থেকে পশ্চিমে (অন্য গ্রহের বিপরীত দিকে) আবর্তন করে?',
        options: [
            'মঙ্গল ও বুধ',
            'শুক্র ও ইউরেনাস',
            'বৃহস্পতি ও শনি',
            'নেপচুন'
        ],
        correctIndex: 1,
        explanation: 'শুক্র (Venus) পূর্ব থেকে পশ্চিমে এবং ইউরেনাস প্রায় ৯৮° হেলে বিপরীতমুখী আবর্তন করে।',
        source: '47th–50th BCS Updated Bank'
    },
    {
        id: 'q_sci_50_12',
        subjectId: 'science',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'mRNA ভ্যাকসিন মানবকোষে কোন প্রক্রিয়ার মাধ্যমে রোগ-প্রতিরোধ ক্ষমতা তৈরি করে?',
        options: [
            'সরাসরি জীবিত ভাইরাস প্রবেশ করিয়ে',
            'স্পাইক প্রোটিন তৈরির বার্তা দিয়ে অ্যান্টিবডি উদ্দীপিত করে',
            'রক্তের লোহিত কণিকা ভেঙে দিয়ে',
            'অ্যান্টিবায়োটিক নিঃসরণ করে'
        ],
        correctIndex: 1,
        explanation: 'mRNA (Messenger RNA) কোষের রাইবোজোমকে ভাইরাসের স্পাইক প্রোটিন তৈরির নির্দেশ দেয়, যার বিপরীতে দেহে প্রতিরক্ষামূলক অ্যান্টিবডি তৈরি হয়।',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= COMPUTER & ICT (12 Questions: 25th–50th BCS) =================
    {
        id: 'q_ict_29_01',
        subjectId: 'ict',
        bcsBatch: '29th BCS',
        batchGroup: '10th-34th',
        question: '১ বাইট (Byte) সমান কত বিট (Bit)?',
        options: [
            '৪ বিট',
            '৮ বিট',
            '১৬ বিট',
            '৩২ বিট'
        ],
        correctIndex: 1,
        explanation: '১ বাইট = ৮ বিট এবং ৪ বিট = ১ নিবল (Nibble)।',
        source: '29th BCS Archive'
    },
    {
        id: 'q_ict_35_02',
        subjectId: 'ict',
        bcsBatch: '35th BCS',
        batchGroup: '35th-44th',
        question: 'দশমিক সংখ্যা ২৫-এর বাইনারি (Binary) মান কত?',
        options: [
            '11001',
            '10101',
            '11011',
            '10011'
        ],
        correctIndex: 0,
        explanation: '২৫ = ১৬ + ৮ + ১ = 11001₂।',
        source: '35th BCS Preliminary'
    },
    {
        id: 'q_ict_37_03',
        subjectId: 'ict',
        bcsBatch: '37th BCS',
        batchGroup: '35th-44th',
        question: 'OSI রেফারেন্স মডেলে মোট কয়টি স্তর (Layer) রয়েছে?',
        options: [
            '৪টি',
            '৫টি',
            '৭টি',
            '৮টি'
        ],
        correctIndex: 2,
        explanation: 'OSI মডেলে ৭টি স্তর রয়েছে: Physical, Data Link, Network, Transport, Session, Presentation এবং Application।',
        source: '37th BCS Preliminary'
    },
    {
        id: 'q_ict_38_04',
        subjectId: 'ict',
        bcsBatch: '38th BCS',
        batchGroup: '35th-44th',
        question: 'কোন লজিক গেটটিকে "Universal Gate" বা সর্বজনীন গেট বলা হয়?',
        options: [
            'AND ও OR',
            'XOR ও XNOR',
            'NAND ও NOR',
            'NOT ও AND'
        ],
        correctIndex: 2,
        explanation: 'শুধুমাত্র NAND অথবা NOR গেট ব্যবহার করে যেকোনো মৌলিক গেট ও লজিক সার্কিট তৈরি করা যায়।',
        source: '38th BCS Preliminary'
    },
    {
        id: 'q_ict_40_05',
        subjectId: 'ict',
        bcsBatch: '40th BCS',
        batchGroup: '35th-44th',
        question: 'CPU এবং প্রধান মেমোরি (RAM)-এর মধ্যে ডেটা আদান-প্রদানের গতি বাড়াতে কোন মেমোরি ব্যবহৃত হয়?',
        options: [
            'ভার্চুয়াল মেমোরি',
            'ক্যাশ মেমোরি (Cache Memory)',
            'ফ্ল্যাশ মেমোরি',
            'ROM'
        ],
        correctIndex: 1,
        explanation: 'ক্যাশ মেমোরি উচ্চগতির SRAM দিয়ে তৈরি, যা CPU ও RAM-এর গতির ব্যবধান কমায়।',
        source: '40th BCS Preliminary'
    },
    {
        id: 'q_ict_41_06',
        subjectId: 'ict',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'HTTPS প্রোটোকলে ডিফল্ট হিসেবে কোন পোর্ট নম্বর ব্যবহৃত হয়?',
        options: [
            '21',
            '25',
            '80',
            '443'
        ],
        correctIndex: 3,
        explanation: 'HTTP পোর্ট 80 এবং এনক্রিপ্টেড HTTPS পোর্ট 443 ব্যবহার করে।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_ict_43_07',
        subjectId: 'ict',
        bcsBatch: '43rd BCS',
        batchGroup: '35th-44th',
        question: 'একটি রিলেশনাল ডেটাবেজে প্রতিটি সারিকে (Row) কী বলা হয়?',
        options: [
            'Attribute',
            'Tuple',
            'Domain',
            'Schema'
        ],
        correctIndex: 1,
        explanation: 'রিলেশনাল ডেটাবেজে সারি = Tuple (Record) এবং কলাম = Attribute (Field)।',
        source: '43rd BCS Preliminary'
    },
    {
        id: 'q_ict_44_08',
        subjectId: 'ict',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'IPv4 অ্যাড্রেস কত বিটের হয়?',
        options: [
            '১৬ বিট',
            '৩২ বিট',
            '৬৪ বিট',
            '১২৮ বিট'
        ],
        correctIndex: 1,
        explanation: 'IPv4 অ্যাড্রেস ৩২ বিটের (৪টি অকটেট) এবং IPv6 অ্যাড্রেস ১২৮ বিটের।',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_ict_45_09',
        subjectId: 'ict',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: 'Bluetooth কোন ধরনের নেটওয়ার্কের উদাহরণ?',
        options: [
            'LAN',
            'PAN (Personal Area Network)',
            'MAN',
            'WAN'
        ],
        correctIndex: 1,
        explanation: 'স্বল্প দূরত্বের ব্যক্তিগত ডিভাইস সংযোগের জন্য Bluetooth হলো PAN (Personal Area Network)-এর উদাহরণ।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_ict_46_10',
        subjectId: 'ict',
        bcsBatch: '46th BCS',
        batchGroup: '45th-50th',
        question: 'বাংলা ভাষাকে কম্পিউটারে ব্যবহারের জন্য ইউনিকোড (Unicode) কত বিটের কোডিং ব্যবহার করে (UTF-16/UTF-8 মূল মান)?',
        options: [
            '৭ বিট',
            '৮ বিট',
            '১৬ বিট (বেসিক প্লেস)',
            '৪ বিট'
        ],
        correctIndex: 2,
        explanation: 'প্রচলিত বিসিএস সিলেবাসে ইউনিকোড মূলত ১৬-বিট (2 বাইট = ৬৫,৫৩৬ ক্যারেক্টার) এবং আধুনিক UTF-8 পরিবর্তনশীল ১–৪ বাইট কোডিং হিসেবে পরিচিত।',
        source: '46th BCS ICT'
    },
    {
        id: 'q_ict_48_11',
        subjectId: 'ict',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'ফিশিং (Phishing) কী ধরনের সাইবার আক্রমণ?',
        options: [
            'নেটওয়ার্ক ট্রাফিক জ্যাম করা',
            'প্রতারণামূলক ইমেইল বা নকল ওয়েবসাইটের মাধ্যমে পাসওয়ার্ড ও সংবেদনশীল তথ্য হাতিয়ে নেওয়া',
            'হার্ডডিস্ক ফরম্যাট করা',
            'সফটওয়্যার আপডেট ব্লক করা'
        ],
        correctIndex: 1,
        explanation: 'Phishing হলো Social Engineering নির্ভর সাইবার আক্রমণ, যেখানে বিশ্বস্ত প্রতিষ্ঠানের ছদ্মবেশে ব্যবহারকারীর লগইন বা কার্ডের তথ্য চুরি করা হয়।',
        source: '47th–50th BCS Updated Bank'
    },
    {
        id: 'q_ict_50_12',
        subjectId: 'ict',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'SQL-এ টেবিল থেকে নির্দিষ্ট শর্তসাপেক্ষে রেকর্ড খুঁজে বের করতে কোন ক্লজ (Clause) ব্যবহৃত হয়?',
        options: [
            'ORDER BY',
            'WHERE',
            'GROUP BY',
            'INSERT INTO'
        ],
        correctIndex: 1,
        explanation: 'SQL SELECT স্টেটমেন্টে সারি ফিল্টার করার জন্য WHERE ক্লজ ব্যবহৃত হয়।',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= MATHEMATICAL REASONING (12 Questions: 10th–50th BCS) =================
    {
        id: 'q_math_10_01',
        subjectId: 'math',
        bcsBatch: '10th BCS',
        batchGroup: '10th-34th',
        question: 'দুটি সংখ্যার অনুপাত ৫ : ৮। উভয়ের সাথে ২ যোগ করলে অনুপাতটি ২ : ৩ হয়। সংখ্যা দুটি কী কী?',
        options: [
            '৭ ও ১১',
            '১২ ও ১৮',
            '১০ ও ২৪',
            '১০ ও ১৬'
        ],
        correctIndex: 3,
        explanation: 'ধরি সংখ্যা দুটি 5x ও 8x। (5x + 2)/(8x + 2) = 2/3 => 15x + 6 = 16x + 4 => x = 2। অতএব সংখ্যা দুটি ১০ ও ১৬।',
        source: '10th BCS Preliminary'
    },
    {
        id: 'q_math_15_02',
        subjectId: 'math',
        bcsBatch: '15th BCS',
        batchGroup: '10th-34th',
        question: '১ থেকে ২০ পর্যন্ত মৌলিক সংখ্যা কয়টি?',
        options: [
            '৭টি',
            '৮টি',
            '৯টি',
            '১০টি'
        ],
        correctIndex: 1,
        explanation: '১ থেকে ২০ পর্যন্ত মৌলিক সংখ্যা হলো ২, ৩, ৫, ৭, ১১, ১৩, ১৭, ১৯ — মোট ৮টি (১ মৌলিক নয়)।',
        source: '15th–24th BCS Archive'
    },
    {
        id: 'q_math_21_03',
        subjectId: 'math',
        bcsBatch: '21st BCS',
        batchGroup: '10th-34th',
        question: 'একটি দ্রব্য ৫০০ টাকায় বিক্রয় করায় ২৫% লাভ হলো। দ্রব্যটির ক্রয়মূল্য কত টাকা?',
        options: [
            '৩৭৫ টাকা',
            '৪০০ টাকা',
            '৪২৫ টাকা',
            '৪৫০ টাকা'
        ],
        correctIndex: 1,
        explanation: '২৫% লাভে ক্রয়মূল্য = (৫০০ × ১০০) / ১২৫ = ৪০০ টাকা।',
        source: '21st BCS Preliminary'
    },
    {
        id: 'q_math_28_04',
        subjectId: 'math',
        bcsBatch: '28th BCS',
        batchGroup: '10th-34th',
        question: 'যদি x + 1/x = 4 হয়, তবে x² + 1/x² এর মান কত?',
        options: [
            '12',
            '14',
            '16',
            '18'
        ],
        correctIndex: 1,
        explanation: 'x² + 1/x² = (x + 1/x)² - 2 = 16 - 2 = 14।',
        source: '28th BCS Preliminary'
    },
    {
        id: 'q_math_33_05',
        subjectId: 'math',
        bcsBatch: '33rd BCS',
        batchGroup: '10th-34th',
        question: 'ত্রিভুজের তিন কোণের সমষ্টি কত ডিগ্রি?',
        options: [
            '৯০°',
            '১৮০°',
            '২৭০°',
            '৩৬০°'
        ],
        correctIndex: 1,
        explanation: 'ইউক্লিডীয় জ্যামিতিতে যেকোনো ত্রিভুজের তিন অন্তঃস্থ কোণের সমষ্টি ১৮০° (দুই সমকোণ)।',
        source: '33rd BCS Preliminary'
    },
    {
        id: 'q_math_36_06',
        subjectId: 'math',
        bcsBatch: '36th BCS',
        batchGroup: '35th-44th',
        question: 'log₂(32) এর মান কত?',
        options: [
            '4',
            '5',
            '6',
            '8'
        ],
        correctIndex: 1,
        explanation: '32 = 2⁵, সুতরাং log₂(2⁵) = 5।',
        source: '36th BCS Preliminary'
    },
    {
        id: 'q_math_39_07',
        subjectId: 'math',
        bcsBatch: '39th BCS',
        batchGroup: '35th-44th',
        question: 'একটি সুষম পঞ্চভুজের প্রতিটি অন্তঃস্থ কোণের মান কত ডিগ্রি?',
        options: [
            '৯০°',
            '১০৮°',
            '১২০°',
            '১৩৫°'
        ],
        correctIndex: 1,
        explanation: '[(5 - 2) × 180°] / 5 = 540° / 5 = 108°।',
        source: '39th BCS Preliminary'
    },
    {
        id: 'q_math_41_08',
        subjectId: 'math',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'একটি বৃত্তের ব্যাসার্ধ দ্বিগুণ করা হলে ক্ষেত্রফল কতগুণ বৃদ্ধি পাবে?',
        options: [
            '২ গুণ',
            '৩ গুণ',
            '৪ গুণ',
            '৮ গুণ'
        ],
        correctIndex: 2,
        explanation: 'ক্ষেত্রফল A = πr²। ব্যাসার্ধ 2r হলে নতুন ক্ষেত্রফল = π(2r)² = 4πr², অর্থাৎ ৪ গুণ হয়।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_math_44_09',
        subjectId: 'math',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: '৫ জন লোকের মধ্য থেকে ৩ জনের একটি কমিটি কত উপায়ে গঠন করা যায়?',
        options: [
            '৬ উপায়ে',
            '১০ উপায়ে',
            '১৫ উপায়ে',
            '২০ উপায়ে'
        ],
        correctIndex: 1,
        explanation: '⁵C₃ = (5 × 4) / (2 × 1) = 10 উপায়ে।',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_math_45_10',
        subjectId: 'math',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: '১ + ৩ + ৫ + ... + ১৯ ধারাটির যোগফল কত?',
        options: [
            '৮১',
            '৯০',
            '১০০',
            '১১০'
        ],
        correctIndex: 2,
        explanation: 'প্রথম n সংখ্যক বিজোড় সংখ্যার সমষ্টি = n²। এখানে পদসংখ্যা n = (১৯ + ১)/২ = ১০, অতএব যোগফল = ১০² = ১০০।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_math_47_11',
        subjectId: 'math',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'একটি নিরপেক্ষ ছক্কা (Dice) নিক্ষেপে জোড় সংখ্যা ওঠার সম্ভাবনা কত?',
        options: [
            '১/৬',
            '১/৩',
            '১/২',
            '২/৩'
        ],
        correctIndex: 2,
        explanation: 'ছক্কায় মোট ফলাফল ৬টি {1,2,3,4,5,6}, যার মধ্যে জোড় {2,4,6} ৩টি। সম্ভাবনা = ৩/৬ = ১/২।',
        source: '47th–50th BCS Updated Bank'
    },
    {
        id: 'q_math_49_12',
        subjectId: 'math',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'বার্ষিক ১০% চক্রবৃদ্ধি সুদে ১০,০০০ টাকার ২ বছরের সুদাসল কত টাকা?',
        options: [
            '১২,০০০ টাকা',
            '১২,১০০ টাকা',
            '১২,২০০ টাকা',
            '১২,৫০০ টাকা'
        ],
        correctIndex: 1,
        explanation: 'চক্রবৃদ্ধি মূলধন C = P(1 + r)ⁿ = 10000 × (1.1)² = 10000 × 1.21 = 12,100 টাকা।',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= MENTAL ABILITY (10 Questions: 25th–50th BCS) =================
    {
        id: 'q_ma_30_01',
        subjectId: 'mental',
        bcsBatch: '30th BCS',
        batchGroup: '10th-34th',
        question: 'ধারাটির পরবর্তী সংখ্যা কত? ২, ৬, ১২, ২০, ৩০, ?',
        options: [
            '৩৮',
            '৪০',
            '৪২',
            '৪৪'
        ],
        correctIndex: 2,
        explanation: 'পার্থক্যগুলো +৪, +৬, +৮, +১০, +১২। তাই ৩০ + ১২ = ৪২।',
        source: '30th–35th BCS Archive'
    },
    {
        id: 'q_ma_35_02',
        subjectId: 'mental',
        bcsBatch: '35th BCS',
        batchGroup: '35th-44th',
        question: 'ঘড়িতে যখন ৩টা ৩০ মিনিট বাজে, তখন ঘণ্টার কাঁটা ও মিনিটের কাঁটার মধ্যবর্তী কোণ কত ডিগ্রি?',
        options: [
            '৬০°',
            '৭৫°',
            '৯০°',
            '১০৫°'
        ],
        correctIndex: 1,
        explanation: '|(60H - 11M)/2| = |(180 - 330)/2| = 75°।',
        source: '35th BCS Preliminary'
    },
    {
        id: 'q_ma_37_03',
        subjectId: 'mental',
        bcsBatch: '37th BCS',
        batchGroup: '35th-44th',
        question: 'কোন বাংলা বানানটি শুদ্ধ?',
        options: [
            'মুহুর্মুহু',
            'মুহূর্মুহু',
            'মুহুর্মুহূ',
            'মূহুর্মুহু'
        ],
        correctIndex: 0,
        explanation: 'শুদ্ধ বানান: মুহুর্মুহু (তিনটিই হ্রস্ব উ-কার)।',
        source: '37th BCS Mental Ability'
    },
    {
        id: 'q_ma_39_04',
        subjectId: 'mental',
        bcsBatch: '39th BCS',
        batchGroup: '35th-44th',
        question: 'এক ব্যক্তি উত্তর দিকে ১০ কিমি হাঁটার পর ডানদিকে ঘুরে ৫ কিমি হাঁটলেন এবং পুনরায় ডানদিকে ঘুরে ১০ কিমি হাঁটলেন। তিনি শুরুর স্থান থেকে কোন দিকে আছেন?',
        options: [
            'উত্তর',
            'দক্ষিণ',
            'পূর্ব',
            'পশ্চিম'
        ],
        correctIndex: 2,
        explanation: 'উত্তর ১০ -> পূর্ব ৫ -> দক্ষিণ ১০। উত্তর ও দক্ষিণ কাটাকাটি হয়ে শুরুর স্থান থেকে ৫ কিমি পূর্বে আছেন।',
        source: '39th BCS Preliminary'
    },
    {
        id: 'q_ma_41_05',
        subjectId: 'mental',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'Book : Library :: Painting : ?',
        options: [
            'Canvas',
            'Brush',
            'Museum',
            'Frame'
        ],
        correctIndex: 2,
        explanation: 'বই যেমন লাইব্রেরিতে সংরক্ষিত ও প্রদর্শিত হয়, চিত্রকর্ম তেমনি জাদুঘরে (Museum) সংরক্ষিত থাকে।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_ma_43_06',
        subjectId: 'mental',
        bcsBatch: '43rd BCS',
        batchGroup: '35th-44th',
        question: 'যদি ROSE = 6821 এবং CHAIR = 73456 হয়, তবে SEARCH এর কোড কত?',
        options: [
            '214673',
            '214763',
            '241673',
            '216473'
        ],
        correctIndex: 0,
        explanation: 'প্রতিস্থাপন অনুযায়ী S=2, E=1, A=4, R=6, C=7, H=3 -> SEARCH = 214673।',
        source: '43rd BCS Preliminary'
    },
    {
        id: 'q_ma_44_07',
        subjectId: 'mental',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'আয়নায় কোনো ঘড়ির সময় ৪টা ১৫ মিনিট দেখালে প্রকৃত সময় কত?',
        options: [
            '৭টা ৪৫ মিনিট',
            '৮টা ৪৫ মিনিট',
            '৭টা ১৫ মিনিট',
            '৮টা ১৫ মিনিট'
        ],
        correctIndex: 0,
        explanation: 'আয়নার প্রতিবিম্বে প্রকৃত সময় বের করতে ১১:৬০ থেকে প্রদত্ত সময় বিয়োগ করতে হয়: ১১:৬০ - ০৪:১৫ = ০৭:৪৫।',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_ma_45_08',
        subjectId: 'mental',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: 'একটি সারিতে রাকিব সামনে থেকে ১০ম এবং পেছন থেকে ১৫তম স্থানে আছে। সারিতে মোট কতজন আছে?',
        options: [
            '২৩ জন',
            '২৪ জন',
            '২৫ জন',
            '২৬ জন'
        ],
        correctIndex: 1,
        explanation: 'মোট সংখ্যা = (সামনে থেকে অবস্থান + পেছন থেকে অবস্থান) - ১ = (১০ + ১৫) - ১ = ২৪ জন।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_ma_47_09',
        subjectId: 'mental',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'একইভাবে ভিন্ন কোনটি? (Odd one out)',
        options: [
            'ঢাকা',
            'খুলনা',
            'চট্টগ্রাম',
            'বগুড়া'
        ],
        correctIndex: 3,
        explanation: 'ঢাকা, খুলনা ও চট্টগ্রাম বাংলাদেশের প্রশাসনিক বিভাগীয় শহর; বগুড়া একটি জেলা শহর (বিভাগ নয়)।',
        source: '47th–50th BCS Updated Bank'
    },
    {
        id: 'q_ma_50_10',
        subjectId: 'mental',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'কোনটি সঠিক ইংরেজি বানান?',
        options: [
            'Bureaucracy',
            'Bureucracy',
            'Buerocracy',
            'Buraucracy'
        ],
        correctIndex: 0,
        explanation: 'সঠিক বানান হলো "Bureaucracy" (B-u-r-e-a-u-c-r-a-c-y)।',
        source: '47th–50th BCS Updated Bank'
    },
    // ================= ETHICS, VALUES & GOOD GOVERNANCE (10 Questions: 35th–50th BCS) =================
    {
        id: 'q_eth_35_01',
        subjectId: 'ethics',
        bcsBatch: '35th BCS',
        batchGroup: '35th-44th',
        question: 'বিশ্বব্যাংক (World Bank) কত সালে সর্বপ্রথম "সুশাসন" (Good Governance) প্রত্যয়টি ব্যবহার করে?',
        options: [
            '১৯৮৫ সালে',
            '১৯৮৯ সালে',
            '১৯৯২ সালে',
            '১৯৯৫ সালে'
        ],
        correctIndex: 1,
        explanation: 'বিশ্বব্যাংক ১৯৮৯ সালে আফ্রিকার উন্নয়ন সংকট বিষয়ক প্রতিবেদনে সর্বপ্রথম "Good Governance" ধারণাটি উল্লেখ করে।',
        source: '35th BCS Preliminary'
    },
    {
        id: 'q_eth_37_02',
        subjectId: 'ethics',
        bcsBatch: '37th BCS',
        batchGroup: '35th-44th',
        question: 'UNDP-র মতে সুশাসনের উপাদান বা ভিত্তি কয়টি?',
        options: [
            '৬টি',
            '৮টি',
            '৯টি',
            '১০টি'
        ],
        correctIndex: 2,
        explanation: 'জাতিসংঘ উন্নয়ন কর্মসূচি (UNDP) ১৯৯৭ সালে সুশাসনের ৯টি মূল উপাদান উল্লেখ করে।',
        source: '37th BCS Preliminary'
    },
    {
        id: 'q_eth_38_03',
        subjectId: 'ethics',
        bcsBatch: '38th BCS',
        batchGroup: '35th-44th',
        question: '"Ethics" শব্দটি কোন গ্রিক শব্দ থেকে উৎপত্তি হয়েছে?',
        options: [
            'Ethos',
            'Eudaimonia',
            'Logos',
            'Moris'
        ],
        correctIndex: 0,
        explanation: 'ইংরেজি "Ethics" শব্দটি গ্রিক শব্দ "Ethos" থেকে এসেছে, যার অর্থ চরিত্র, রীতি বা আচরণ।',
        source: '38th BCS Preliminary'
    },
    {
        id: 'q_eth_40_04',
        subjectId: 'ethics',
        bcsBatch: '40th BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশে "জাতীয় শুদ্ধাচার কৌশল" (National Integrity Strategy) কত সালে প্রণীত হয়?',
        options: [
            '২০০৯ সালে',
            '২০১২ সালে',
            '২০১৫ সালে',
            '২০১৮ সালে'
        ],
        correctIndex: 1,
        explanation: '২০১২ সালে বাংলাদেশ সরকার জাতীয় শুদ্ধাচার কৌশল (NIS) অনুমোদন করে।',
        source: '40th BCS Preliminary'
    },
    {
        id: 'q_eth_41_05',
        subjectId: 'ethics',
        bcsBatch: '41st BCS',
        batchGroup: '35th-44th',
        question: 'সুশাসনের পথে সবচেয়ে বড় অন্তরায় কোনটি?',
        options: [
            'স্বচ্ছতা',
            'জবাবদিহিতা',
            'দুর্নীতি ও স্বজনপ্রীতি',
            'আইনের শাসন'
        ],
        correctIndex: 2,
        explanation: 'দুর্নীতি, স্বজনপ্রীতি ও জবাবদিহিতার অভাব সুশাসন প্রতিষ্ঠার প্রধান প্রতিবন্ধকতা।',
        source: '41st BCS Preliminary'
    },
    {
        id: 'q_eth_43_06',
        subjectId: 'ethics',
        bcsBatch: '43rd BCS',
        batchGroup: '35th-44th',
        question: 'বাংলাদেশে তথ্য অধিকার আইন (Right to Information Act) কত সালে প্রণীত হয়?',
        options: [
            '২০০৭ সালে',
            '২০০৯ সালে',
            '২০১১ সালে',
            '২০১৩ সালে'
        ],
        correctIndex: 1,
        explanation: 'রাষ্ট্রীয় কর্মকাণ্ডে স্বচ্ছতা ও জবাবদিহিতা নিশ্চিত করতে ২০০৯ সালে তথ্য অধিকার আইন প্রণীত হয়।',
        source: '43rd BCS Preliminary'
    },
    {
        id: 'q_eth_44_07',
        subjectId: 'ethics',
        bcsBatch: '44th BCS',
        batchGroup: '35th-44th',
        question: 'মূল্যবোধ শিক্ষার প্রধান লক্ষ্য কী?',
        options: [
            'অর্থনৈতিক সমৃদ্ধি অর্জন',
            'সামাজিক অবক্ষয় রোধ ও নৈতিক চরিত্র গঠন',
            'প্রশাসনিক ক্ষমতা বৃদ্ধি',
            'প্রযুক্তিগত দক্ষতা উন্নয়ন'
        ],
        correctIndex: 1,
        explanation: 'মূল্যবোধ শিক্ষার অন্যতম প্রধান লক্ষ্য হলো নৈতিক সচেতনতা সৃষ্টি এবং সামাজিক অবক্ষয় রোধ করা।',
        source: '44th BCS Preliminary'
    },
    {
        id: 'q_eth_45_08',
        subjectId: 'ethics',
        bcsBatch: '45th BCS',
        batchGroup: '45th-50th',
        question: '"Power tends to corrupt, and absolute power corrupts absolutely"—উক্তিটি কার?',
        options: [
            'প্লেটো',
            'অ্যারিস্টটল',
            'লর্ড অ্যাক্টন (Lord Acton)',
            'জন লক'
        ],
        correctIndex: 2,
        explanation: 'ব্রিটিশ ঐতিহাসিক লর্ড অ্যাক্টন ১৮৮৭ সালে ক্ষমতার অপব্যবহার ও নৈতিকতা প্রসঙ্গে এই বিখ্যাত উক্তি করেন।',
        source: '45th BCS Preliminary'
    },
    {
        id: 'q_eth_46_09',
        subjectId: 'ethics',
        bcsBatch: '46th BCS',
        batchGroup: '45th-50th',
        question: 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে নাগরিকদের সরকারি সম্পত্তি রক্ষার এবং শৃঙ্খলা পালনের "নাগরিক কর্তব্য" উল্লেখ রয়েছে?',
        options: [
            'অনুচ্ছেদ ১৯',
            'অনুচ্ছেদ ২১',
            'অনুচ্ছেদ ২৩',
            'অনুচ্ছেদ ২৫'
        ],
        correctIndex: 1,
        explanation: 'সংবিধানের ২১ নং অনুচ্ছেদে নাগরিক ও সরকারি কর্মচারীদের কর্তব্য (সংবিধান ও আইন মান্য করা, শৃঙ্খলা রক্ষা এবং প্রজাতন্ত্রের কর্মে নিয়োজিত ব্যক্তিদের জনসেবার চেষ্টা) বর্ণিত হয়েছে।',
        source: '46th BCS Ethics & Constitution'
    },
    {
        id: 'q_eth_50_10',
        subjectId: 'ethics',
        bcsBatch: '47th–50th Updated',
        batchGroup: '45th-50th',
        question: 'ই-গভর্ন্যান্স (E-Governance) সরাসরি সুশাসনের কোন দুটি স্তম্ভকে সবচেয়ে বেশি শক্তিশালী করে?',
        options: [
            'স্বচ্ছতা ও জবাবদিহিতা',
            'কেন্দ্রীকরণ ও আমলাতান্ত্রিক জটিলতা',
            'সামরিক ব্যয় ও গোপনীয়তা',
            'আইন প্রণয়ন ও কর বৃদ্ধি'
        ],
        correctIndex: 0,
        explanation: 'ডিজিটাল ও স্বয়ংক্রিয় সরকারি সেবা প্রদানের ফলে দুর্নীতি হ্রাস পায় এবং প্রশাসনিক স্বচ্ছতা ও জবাবদিহিতা বৃদ্ধি পায়।',
        source: '47th–50th BCS Updated Bank'
    }
];
}),"[project]/src/data/bcsQuestions.ts [app-ssr] (ecmascript) <export RICH_BCS_MCQ_BANK as CURATED_MCQ_BANK>",((__turbopack_context__) => {


__turbopack_context__.s([
    "CURATED_MCQ_BANK",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsQuestions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["RICH_BCS_MCQ_BANK"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$bcsQuestions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/data/bcsQuestions.ts [app-ssr] (ecmascript)");
}),"[project]/src/lib/bcsStore.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "createCustomQuestion",
    ()=>createCustomQuestion,
    "createStudyTask",
    ()=>createStudyTask,
    "deleteCustomQuestion",
    ()=>deleteCustomQuestion,
    "deleteModelTestResult",
    ()=>deleteModelTestResult,
    "deleteStudyNote",
    ()=>deleteStudyNote,
    "deleteStudySession",
    ()=>deleteStudySession,
    "deleteStudyTask",
    ()=>deleteStudyTask,
    "logStudySession",
    ()=>logStudySession,
    "recordQuestionAttempt",
    ()=>recordQuestionAttempt,
    "saveModelTestResult",
    ()=>saveModelTestResult,
    "saveStudyNote",
    ()=>saveStudyNote,
    "saveSyllabusProgress",
    ()=>saveSyllabusProgress,
    "subscribeUserCollection",
    ()=>subscribeUserCollection,
    "toggleQuestionBookmark",
    ()=>toggleQuestionBookmark,
    "toggleStudyNotePin",
    ()=>toggleStudyNotePin,
    "toggleStudyTask",
    ()=>toggleStudyTask
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$firestore$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/firestore/dist/index.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__b5__as__collection$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/common-leYbMIxr.node.mjs [app-ssr] (ecmascript) <export b5 as collection>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/common-leYbMIxr.node.mjs [app-ssr] (ecmascript) <export t as doc>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/common-leYbMIxr.node.mjs [app-ssr] (ecmascript) <export bk as serverTimestamp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/firebase.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/validation.ts [app-ssr] (ecmascript)");
;
;
;
function generateSafeId(prefix) {
    const randomPart = Math.random().toString(36).slice(2, 10);
    return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}
function subscribeUserCollection(userId, subcollection, onData, orderByField) {
    const path = `users/${userId}/${subcollection}`;
    const colRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__b5__as__collection$3e$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, subcollection);
    const q = orderByField ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["query"])(colRef, (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["where"])('userId', '==', userId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderBy"])(orderByField, 'desc')) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["query"])(colRef, (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["where"])('userId', '==', userId));
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["onSnapshot"])(q, (snapshot)=>{
        const items = snapshot.docs.map((d)=>({
                id: d.id,
                ...d.data()
            }));
        onData(items);
    }, (error)=>{
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, path);
    });
}
async function saveSyllabusProgress(userId, topicId, subjectId, status, confidence) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isValidDocumentId"])(topicId, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].topicIdMaxBytes)) {
        throw new Error('Invalid syllabus topic identifier.');
    }
    const path = `users/${userId}/syllabusProgress/${topicId}`;
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'syllabusProgress', topicId);
    const safeConfidence = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(confidence, 1, 5);
    try {
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getDoc"])(ref);
        if (snap.exists()) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["updateDoc"])(ref, {
                status,
                confidence: safeConfidence,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])(ref, {
                userId,
                topicId,
                subjectId,
                status,
                confidence: safeConfidence,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, path);
    }
}
async function recordQuestionAttempt(userId, questionId, subjectId, isCorrect, existing) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isValidDocumentId"])(questionId, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].questionIdMaxBytes)) {
        throw new Error('Invalid question identifier.');
    }
    const path = `users/${userId}/questionProgress/${questionId}`;
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'questionProgress', questionId);
    const nextAttempts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])((existing?.attempts ?? 0) + 1, 1, 10000);
    const nextCorrect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])((existing?.correctCount ?? 0) + (isCorrect ? 1 : 0), 0, nextAttempts);
    try {
        if (existing) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["updateDoc"])(ref, {
                attempts: nextAttempts,
                correctCount: nextCorrect,
                lastWrong: !isCorrect,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])(ref, {
                userId,
                questionId,
                subjectId,
                attempts: 1,
                correctCount: isCorrect ? 1 : 0,
                lastWrong: !isCorrect,
                bookmarked: false,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, path);
    }
}
async function toggleQuestionBookmark(userId, questionId, subjectId, nextBookmarked, existing) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isValidDocumentId"])(questionId, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].questionIdMaxBytes)) {
        throw new Error('Invalid question identifier.');
    }
    const path = `users/${userId}/questionProgress/${questionId}`;
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'questionProgress', questionId);
    try {
        if (existing) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["updateDoc"])(ref, {
                bookmarked: nextBookmarked,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])(ref, {
                userId,
                questionId,
                subjectId,
                attempts: 0,
                correctCount: 0,
                lastWrong: false,
                bookmarked: nextBookmarked,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, path);
    }
}
async function createCustomQuestion(userId, input) {
    const id = generateSafeId('cq');
    const path = `users/${userId}/customQuestions/${id}`;
    const cleanQuestion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.question, 'Question', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].questionMinBytes, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].questionMaxBytes);
    const cleanOptions = [
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.options[0], 'Option A', 1, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].optionMaxBytes),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.options[1], 'Option B', 1, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].optionMaxBytes),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.options[2], 'Option C', 1, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].optionMaxBytes),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.options[3], 'Option D', 1, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].optionMaxBytes)
    ];
    const cleanExplanation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["truncateUtf8"])(input.explanation, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].explanationMaxBytes);
    const cleanSource = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["truncateUtf8"])(input.source || 'Personal Bank', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].sourceMaxBytes);
    const safeCorrectIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(input.correctIndex, 0, 3);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'customQuestions', id), {
            userId,
            subjectId: input.subjectId,
            question: cleanQuestion,
            options: cleanOptions,
            correctIndex: safeCorrectIndex,
            explanation: cleanExplanation,
            source: cleanSource,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
        });
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, path);
    }
}
async function deleteCustomQuestion(userId, questionId) {
    const path = `users/${userId}/customQuestions/${questionId}`;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["deleteDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'customQuestions', questionId));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, path);
    }
}
async function saveModelTestResult(userId, input) {
    const id = generateSafeId('mt');
    const path = `users/${userId}/modelTestResults/${id}`;
    const cleanTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.title, 'Test title', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].testTitleMinBytes, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].testTitleMaxBytes);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'modelTestResults', id), {
            userId,
            title: cleanTitle,
            mode: input.mode,
            subjectFilter: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["truncateUtf8"])(input.subjectFilter, 50) || 'all',
            totalQuestions: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(input.totalQuestions, 1, 200),
            answeredCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(input.answeredCount, 0, 200),
            correctCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(input.correctCount, 0, 200),
            wrongCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(input.wrongCount, 0, 200),
            score: Number(input.score.toFixed(2)),
            durationSeconds: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(input.durationSeconds, 0, 18000),
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
        });
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, path);
    }
}
async function deleteModelTestResult(userId, resultId) {
    const path = `users/${userId}/modelTestResults/${resultId}`;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["deleteDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'modelTestResults', resultId));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, path);
    }
}
async function saveStudyNote(userId, input) {
    const cleanTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.title, 'Note title', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].noteTitleMinBytes, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].noteTitleMaxBytes);
    const cleanContent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.content, 'Note content', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].noteContentMinBytes, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].noteContentMaxBytes);
    if (input.id) {
        const path = `users/${userId}/studyNotes/${input.id}`;
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["updateDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studyNotes', input.id), {
                subjectId: input.subjectId,
                title: cleanTitle,
                content: cleanContent,
                pinned: input.pinned,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, path);
        }
    } else {
        const id = generateSafeId('note');
        const path = `users/${userId}/studyNotes/${id}`;
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studyNotes', id), {
                userId,
                subjectId: input.subjectId,
                title: cleanTitle,
                content: cleanContent,
                pinned: input.pinned,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])(),
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
            });
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, path);
        }
    }
}
async function toggleStudyNotePin(userId, noteId, pinned) {
    const path = `users/${userId}/studyNotes/${noteId}`;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["updateDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studyNotes', noteId), {
            pinned,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
        });
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, path);
    }
}
async function deleteStudyNote(userId, noteId) {
    const path = `users/${userId}/studyNotes/${noteId}`;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["deleteDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studyNotes', noteId));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, path);
    }
}
async function createStudyTask(userId, input) {
    const id = generateSafeId('task');
    const path = `users/${userId}/studyTasks/${id}`;
    const cleanTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["assertValidString"])(input.title, 'Task title', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].taskTitleMinBytes, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].taskTitleMaxBytes);
    const cleanDate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["truncateUtf8"])(input.dueDate, 20);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studyTasks', id), {
            userId,
            subjectId: input.subjectId,
            title: cleanTitle,
            completed: false,
            dueDate: cleanDate,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
        });
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, path);
    }
}
async function toggleStudyTask(userId, taskId, completed) {
    const path = `users/${userId}/studyTasks/${taskId}`;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["updateDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studyTasks', taskId), {
            completed,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
        });
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, path);
    }
}
async function deleteStudyTask(userId, taskId) {
    const path = `users/${userId}/studyTasks/${taskId}`;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["deleteDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studyTasks', taskId));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, path);
    }
}
async function logStudySession(userId, input) {
    const id = generateSafeId('ses');
    const path = `users/${userId}/studySessions/${id}`;
    const safeMinutes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clampInt"])(input.minutes, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].sessionMinutesMin, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].sessionMinutesMax);
    const cleanNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["truncateUtf8"])(input.note, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FIELD_LIMITS"].sessionNoteMaxBytes);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["setDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studySessions', id), {
            userId,
            subjectId: input.subjectId,
            minutes: safeMinutes,
            note: cleanNote,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__bk__as__serverTimestamp$3e$__["serverTimestamp"])()
        });
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, path);
    }
}
async function deleteStudySession(userId, sessionId) {
    const path = `users/${userId}/studySessions/${sessionId}`;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["deleteDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], 'users', userId, 'studySessions', sessionId));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$firebase$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, path);
    }
}
}),"[project]/src/lib/firebase.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "OperationType",
    ()=>OperationType,
    "auth",
    ()=>auth,
    "db",
    ()=>db,
    "googleProvider",
    ()=>googleProvider,
    "handleFirestoreError",
    ()=>handleFirestoreError
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$app$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/app/dist/index.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/app/dist/esm/index.esm.js [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$auth$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/auth/dist/index.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__D__as__getAuth$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/node-esm/totp-Cx8BEadN.js [app-ssr] (ecmascript) <export D as getAuth>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__f__as__GoogleAuthProvider$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/node-esm/totp-Cx8BEadN.js [app-ssr] (ecmascript) <export f as GoogleAuthProvider>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$firestore$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/firestore/dist/index.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/common-leYbMIxr.node.mjs [app-ssr] (ecmascript) <export t as doc>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__be__as__getFirestore$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/common-leYbMIxr.node.mjs [app-ssr] (ecmascript) <export be as getFirestore>");
var __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/firebase-applet-config.json.[json].cjs [app-ssr] (ecmascript)");
'use client';
;
;
;
;
const app = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getApps"])().length > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getApps"])()[0] : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["initializeApp"])(__TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"]);
const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__be__as__getFirestore$3e$__["getFirestore"])(app, __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].firestoreDatabaseId);
const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__D__as__getAuth$3e$__["getAuth"])(app);
const googleProvider = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$totp$2d$Cx8BEadN$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__f__as__GoogleAuthProvider$3e$__["GoogleAuthProvider"]();
googleProvider.setCustomParameters({
    prompt: 'select_account'
});
var OperationType = /*#__PURE__*/ function(OperationType) {
    OperationType["CREATE"] = "create";
    OperationType["UPDATE"] = "update";
    OperationType["DELETE"] = "delete";
    OperationType["LIST"] = "list";
    OperationType["GET"] = "get";
    OperationType["WRITE"] = "write";
    return OperationType;
}({});
function handleFirestoreError(error, operationType, path) {
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
            userId: auth.currentUser?.uid,
            email: auth.currentUser?.email,
            emailVerified: auth.currentUser?.emailVerified,
            isAnonymous: auth.currentUser?.isAnonymous,
            tenantId: auth.currentUser?.tenantId,
            providerInfo: auth.currentUser?.providerData?.map((provider)=>({
                    providerId: provider.providerId,
                    email: provider.email
                })) || []
        },
        operationType,
        path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
}
async function testConnection() {
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getDocFromServer"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$common$2d$leYbMIxr$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__t__as__doc$3e$__["doc"])(db, 'test', 'connection'));
    } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
            console.error('Please check your Firebase configuration.');
        }
    }
}
if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
;
}),"[project]/src/lib/validation.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "FIELD_LIMITS",
    ()=>FIELD_LIMITS,
    "VALID_ID_REGEX",
    ()=>VALID_ID_REGEX,
    "assertValidString",
    ()=>assertValidString,
    "clampInt",
    ()=>clampInt,
    "isValidDocumentId",
    ()=>isValidDocumentId,
    "truncateUtf8",
    ()=>truncateUtf8,
    "utf8ByteLength",
    ()=>utf8ByteLength
]);
/**
 * Client-side validation synchronized with firebase-blueprint.json & firestore.rules.
 * Uses UTF-8 byte lengths because Firestore rules `.size()` measures UTF-8 bytes.
 */ const textEncoder = new TextEncoder();
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
function utf8ByteLength(value) {
    return textEncoder.encode(value).length;
}
function truncateUtf8(value, maxBytes) {
    const trimmed = value.trim();
    if (utf8ByteLength(trimmed) <= maxBytes) {
        return trimmed;
    }
    let result = '';
    for (const ch of trimmed){
        const next = result + ch;
        if (utf8ByteLength(next) > maxBytes) {
            break;
        }
        result = next;
    }
    return result;
}
function isValidDocumentId(id, maxBytes = 128) {
    return id.length >= 1 && utf8ByteLength(id) <= maxBytes && VALID_ID_REGEX.test(id);
}
const FIELD_LIMITS = {
    uidMaxBytes: 128,
    topicIdMaxBytes: 80,
    questionIdMaxBytes: 80,
    subjectIdMaxBytes: 40,
    displayNameMaxBytes: 200,
    targetBcsMaxBytes: 80,
    examDateMaxBytes: 20,
    dailyGoalMin: 15,
    dailyGoalMax: 960,
    questionMinBytes: 3,
    questionMaxBytes: 2000,
    optionMinBytes: 1,
    optionMaxBytes: 800,
    explanationMaxBytes: 3000,
    sourceMaxBytes: 300,
    testTitleMinBytes: 2,
    testTitleMaxBytes: 300,
    noteTitleMinBytes: 1,
    noteTitleMaxBytes: 400,
    noteContentMinBytes: 1,
    noteContentMaxBytes: 12000,
    taskTitleMinBytes: 1,
    taskTitleMaxBytes: 500,
    sessionMinutesMin: 1,
    sessionMinutesMax: 360,
    sessionNoteMaxBytes: 600
};
function assertValidString(value, fieldLabel, minBytes, maxBytes) {
    const cleaned = value.trim();
    const bytes = utf8ByteLength(cleaned);
    if (bytes < minBytes) {
        throw new Error(`${fieldLabel} cannot be empty.`);
    }
    if (bytes > maxBytes) {
        throw new Error(`${fieldLabel} is too long (maximum ${maxBytes} bytes).`);
    }
    return cleaned;
}
function clampInt(value, min, max) {
    const rounded = Math.round(Number.isFinite(value) ? value : min);
    return Math.min(max, Math.max(min, rounded));
}
})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/dns [external] (dns, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("dns", () => require("dns"));

module.exports = mod;
}),"[externals]/events [external] (events, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),"[externals]/fs [external] (fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),"[externals]/http [external] (http, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),"[externals]/http2 [external] (http2, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("http2", () => require("http2"));

module.exports = mod;
}),"[externals]/net [external] (net, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),"[externals]/os [external] (os, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),"[externals]/process [external] (process, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("process", () => require("process"));

module.exports = mod;
}),"[externals]/stream [external] (stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),"[externals]/tls [external] (tls, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),"[externals]/url [external] (url, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),"[externals]/util [external] (util, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),"[externals]/zlib [external] (zlib, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),"[project]/firebase-applet-config.json.[json].cjs [app-ssr] (ecmascript)",((__turbopack_context__, module, exports) => {

module.exports = {
    "projectId": "plated-sequencer-nds98",
    "appId": "1:45575656279:web:b9d64aaad8215b82d4e412",
    "apiKey": "AIzaSyCxGM8oZBXUFNfC4t4-rM1dAEFY9H_T2Uk",
    "authDomain": "plated-sequencer-nds98.firebaseapp.com",
    "firestoreDatabaseId": "ai-studio-a27be800-e218-491f-b45f-3655d880add9",
    "storageBucket": "plated-sequencer-nds98.firebasestorage.app",
    "messagingSenderId": "45575656279",
    "measurementId": "",
    "oAuthClientId": "45575656279-d9nadpmopfog65vh2uhsr7i1jn9at2se.apps.googleusercontent.com",
    "recaptchaSiteKey": ""
};
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__13tqywh-qtbgu._.js.map