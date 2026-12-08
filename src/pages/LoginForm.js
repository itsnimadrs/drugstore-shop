import React, { useState } from "react";
import { Button, Checkbox, Label, TextInput } from "flowbite-react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../features/auth";
import { useDispatch } from "react-redux";

export default function LoginForm(shouldNavigate) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   try {
  //     const response = await fetch("http://localhost:8000/api/auth/login", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({ username, password }),
  //     });

  //     if (response.ok) {
  //       setFormError("");
  //       navigate("/admin/administrationPanel");
  //     } else {
  //       const errorData = await response.json();
  //       setFormError(errorData.message);
  //     }
  //   } catch (error) {
  //     console.error("Error occurred during login:", error);
  //     setFormError("An unexpected error occurred. Please try again.");
  //   }
  // };

  const onSubmit = (event) => {
    event.preventDefault();

    const isValid = isFormValid();
    if (!isValid) {
      return;
    }

    const formData = {
      username,
      password,
    };

    dispatch(loginUser(formData));

    if (shouldNavigate) {
      navigate("/admin/administrationPanel");
      }
  };

  const isFormValid = () => {
    const usernameIsValid =
      typeof username === "string" && username.trim().length;
    const passwordIsValid =
      typeof password === "string" && password.trim().length;

    return usernameIsValid && passwordIsValid;
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full flex items-center justify-center bg-slate-100 px-4 py-8"
    >
      <form
        onSubmit={onSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm"
      >
        <div className="flex flex-col justify-center text-center text-xl sm:text-2xl font-bold mb-4 sm:mb-8">
          ورود به پنل مدیریت
        </div>
        <div>
          <TextInput
            id="username"
            type="text"
            placeholder="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <TextInput
            id="password1"
            type="password"
            placeholder="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 mt-4">
          <Checkbox id="remember" className="h-5 w-5" />
          <Label htmlFor="remember" className="py-1">مرا به خاطر بسپار</Label>
        </div>
        <Button onSubmit={onSubmit} className="mt-6 w-full" gradientMonochrome="teal" type="submit">
          ورود
        </Button>
        {formError && <div className="text-red-500">{formError}</div>}
        <div className="text-base sm:text-lg underline flex justify-center">
          <Link to="/" className="inline-block px-3 py-2">بازگشت به سایت</Link>
        </div>
      </form>
    </div>
  );
}
