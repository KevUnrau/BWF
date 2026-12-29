import Button from "./Button";
import Form from "./Form";
import { useState } from "react";
import { useApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import FieldGroup from "./FieldGroup";

function SignUp() {
  const [user, setUser] = useState({ mail: "", name: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { apiFetch } = useApi();
  const { toast } = useToast();

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    const body = user;
    try {
      const response = await apiFetch("/auth/signup", {
        method: "POST",
        body: JSON.stringify(body),
        credentials: "include",
      });
      login(response.user, response.token);
      navigate("/profile", { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Form title="Sign up" onSubmit={handleSubmit}>
        <FieldGroup id="mail" title="Email">
          <input
            id="mail"
            type="email"
            placeholder="Enter mail"
            value={user.mail}
            onChange={(event) => {
              setUser({ ...user, mail: event.target.value });
            }}
          ></input>
        </FieldGroup>

        <FieldGroup id="username" title="Username">
          <input
            id="username"
            type="text"
            placeholder="Enter username"
            value={user.name}
            onChange={(event) => {
              setUser({ ...user, name: event.target.value });
            }}
          ></input>
        </FieldGroup>

        <FieldGroup id="password" title="Password">
          <input
            id="password"
            type="password"
            placeholder="Enter password"
            value={user.password}
            onChange={(event) => {
              setUser({ ...user, password: event.target.value });
            }}
          ></input>
        </FieldGroup>

        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Signing up..." : "Sign up"}
        </Button>
      </Form>
    </>
  );
}

export default SignUp;
