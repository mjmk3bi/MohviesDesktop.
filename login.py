import tkinter as tk
from tkinter import messagebox
import hashlib

# -------------------------------
# STORED LOGIN VARIABLES
# -------------------------------
stored_username = "admin"
stored_password_hash = hashlib.sha256("1234".encode()).hexdigest()

MAX_ATTEMPTS = 3
LOCKOUT_TIME = 60

failed_attempts = 0
lockout_active = False
current_step = "username"

# -------------------------------
# FUNCTIONS
# -------------------------------
def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def start_lockout():
    global failed_attempts, lockout_active
    lockout_active = True

    login_button.config(state="disabled")
    back_button.config(state="disabled")
    password_entry.config(state="disabled")

    countdown = LOCKOUT_TIME

    def timer():
        global failed_attempts, lockout_active  # <-- THIS WAS MISSING
        nonlocal countdown
        if countdown > 0:
            lockout_label.config(
                text=f"Too many attempts. Try again in {countdown}s"
            )
            countdown -= 1
            root.after(1000, timer)
        else:
            lockout_label.config(text="")
            failed_attempts = 0
            lockout_active = False

            login_button.config(state="normal")
            back_button.config(state="normal")
            password_entry.config(state="normal")
            password_entry.focus()

    timer()

def show_password_step():
    global current_step
    current_step = "password"

    prompt_label.config(text=f"Enter password for {username_var.get()}")

    username_entry.place_forget()
    continue_button.place_forget()

    password_entry.place(rely=0.5, relx=0.5, anchor="center")
    login_button.place(rely=0.68, relx=0.5, anchor="center")
    back_button.place(rely=0.82, relx=0.5, anchor="center")

    password_entry.focus()

def back_to_username():
    global current_step, failed_attempts
    current_step = "username"
    failed_attempts = 0
    lockout_label.config(text="")

    password_entry.place_forget()
    login_button.place_forget()
    back_button.place_forget()

    prompt_label.config(text="Enter your username")

    username_entry.place(rely=0.5, relx=0.5, anchor="center")
    continue_button.place(rely=0.68, relx=0.5, anchor="center")

    username_entry.focus()

def continue_to_password():
    username = username_var.get().strip()

    if username == "":
        messagebox.showwarning("Input Error", "Please enter a username.")
        return

    if username != stored_username:
        messagebox.showerror("Error", "Username not found.")
        return

    show_password_step()

def check_login():
    global failed_attempts

    if lockout_active:
        return

    password = password_var.get().strip()

    if password == "":
        messagebox.showwarning("Input Error", "Please enter a password.")
        return

    password_hash = hash_password(password)

    if password_hash == stored_password_hash:
        messagebox.showinfo("Login Successful", "Welcome! Access granted.")
        failed_attempts = 0
    else:
        failed_attempts += 1
        remaining = MAX_ATTEMPTS - failed_attempts

        messagebox.showerror(
            "Login Failed",
            f"Incorrect password.\nAttempts left: {remaining}"
        )

        password_var.set("")

        if failed_attempts >= MAX_ATTEMPTS:
            start_lockout()

def on_username_return(event):
    continue_to_password()

def on_password_return(event):
    check_login()
# -------------------------------
# GUI SETUP
# -------------------------------
root = tk.Tk()
root.title("Smart Home Login")
root.geometry("450x400")
root.configure(bg="#1e1e1e")
root.resizable(False, False)

# -------------------------------
# STYLES
# -------------------------------
TITLE_FONT = ("Segoe UI", 20, "bold")
PROMPT_FONT = ("Segoe UI", 14)
LABEL_FONT = ("Segoe UI", 12)

ENTRY_BG = "#1e1e1e"
ENTRY_FG = "white"
BUTTON_BG = "#0984e3"
BUTTON_FG = "white"

# -------------------------------
# LAYOUT
# -------------------------------
tk.Label(root, text="Welcome!", font=TITLE_FONT, bg="#1e1e1e", fg="white").pack(pady=(25, 5))
tk.Label(root, text="🏠", font=("Segoe UI", 48), bg="#1e1e1e", fg="#cc785c").pack()

content_frame = tk.Frame(root, bg="#1e1e1e", height=260)
content_frame.pack(fill="both", expand=True)
content_frame.pack_propagate(False)

prompt_label = tk.Label(
    content_frame,
    text="Enter your username",
    font=PROMPT_FONT,
    bg="#1e1e1e",
    fg="white"
)
prompt_label.place(rely=0.25, relx=0.5, anchor="center")

username_var = tk.StringVar()
username_entry = tk.Entry(
    content_frame,
    textvariable=username_var,
    font=("Segoe UI", 14),
    bg=ENTRY_BG,
    fg=ENTRY_FG,
    relief="flat",
    highlightthickness=2,
    highlightbackground="gray",
    highlightcolor="white",
    width=25,
    insertbackground="white"
)
username_entry.place(rely=0.5, relx=0.5, anchor="center")
username_entry.bind("<Return>", on_username_return)
username_entry.focus()

continue_button = tk.Button(
    content_frame,
    text="Continue",
    font=LABEL_FONT,
    bg=BUTTON_BG,
    fg=BUTTON_FG,
    width=15,
    bd=0,
    relief="flat",
    command=continue_to_password,
    cursor="hand2"
)
continue_button.place(rely=0.68, relx=0.5, anchor="center")

password_var = tk.StringVar()
password_entry = tk.Entry(
    content_frame,
    textvariable=password_var,
    font=("Segoe UI", 14),
    bg=ENTRY_BG,
    fg=ENTRY_FG,
    show="●",
    relief="flat",
    highlightthickness=2,
    highlightbackground="gray",
    highlightcolor="white",
    width=25,
    insertbackground="white"
)
password_entry.bind("<Return>", on_password_return)

login_button = tk.Button(
    content_frame,
    text="Login",
    font=LABEL_FONT,
    bg=BUTTON_BG,
    fg=BUTTON_FG,
    width=15,
    bd=0,
    relief="flat",
    command=check_login,
    cursor="hand2"
)

back_button = tk.Button(
    content_frame,
    text="← Back",
    font=("Segoe UI", 10),
    bg="#1e1e1e",
    fg="#0984e3",
    bd=0,
    relief="flat",
    command=back_to_username,
    cursor="hand2"
)

lockout_label = tk.Label(
    content_frame,
    text="",
    font=("Segoe UI", 11),
    bg="#1e1e1e",
    fg="#d63031"
)
lockout_label.place(rely=0.90, relx=0.5, anchor="center")

# -------------------------------
# START APP
# -------------------------------
root.mainloop()
