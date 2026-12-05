' DW公众号排版助手 · 无 cmd 启动器
' 直接调用真实 Python，绕开微软商店的 python 占位符
Option Explicit

Dim ws, fso, py, folder, args

py = "C:\Users\jdhlp\.workbuddy\binaries\python\versions\3.13.12\python.exe"
Set fso = CreateObject("Scripting.FileSystemObject")

If Not fso.FileExists(py) Then
  py = "C:\Users\jdhlp\AppData\Local\Programs\Python\Python313\python.exe"
End If
If Not fso.FileExists(py) Then
  py = "C:\Users\jdhlp\AppData\Local\Programs\Python\Python312\python.exe"
End If

If Not fso.FileExists(py) Then
  MsgBox "找不到 Python，请确认 WorkBuddy 内置 Python 存在。", 16, "DW公众号排版助手"
  WScript.Quit 1
End If

folder = Left(WScript.ScriptFullName, InStrRev(WScript.ScriptFullName, "\"))
args = """" & folder & "server.py"""
Set ws = CreateObject("WScript.Shell")
ws.Run """" & py & """ " & args, 1, False
