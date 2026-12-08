
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    // Verify authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Validate required full name
    const full_name =
      typeof body.full_name === "string" ? body.full_name.trim() : "";

    if (!full_name) {
      return NextResponse.json(
        { error: "Full name cannot be empty." },
        { status: 400 }
      );
    }

    if (full_name.length > 100) {
      return NextResponse.json(
        { error: "Full name must not exceed 100 characters." },
        { status: 400 }
      );
    }

    // Validate age before updating anything
    const ageValue = body.age;
    let age: number | null = null;

    if (ageValue !== "" && ageValue !== null && ageValue !== undefined) {
      age = Number(ageValue);

      if (!Number.isInteger(age) || age < 1 || age > 120) {
        return NextResponse.json(
          { error: "Age must be a whole number between 1 and 120." },
          { status: 400 }
        );
      }
    }

    // Verify role
    const { data: profile, error: roleError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (roleError || !profile) {
      return NextResponse.json(
        { error: "Unable to verify account role." },
        { status: 500 }
      );
    }

    // Update full name
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name })
      .eq("id", user.id);

    if (profileError) {
      console.error(profileError);
      return NextResponse.json(
        { error: "Failed to update profile." },
        { status: 500 }
      );
    }

    // Update student information
    if (profile.role === "student") {
      const { error: studentError } = await supabase
        .from("student_profiles")
        .update({
          gender: typeof body.gender === "string" ? body.gender.trim() || null : null,
          age,
          phone: typeof body.phone === "string" ? body.phone.trim() || null : null,
          program: typeof body.program === "string" ? body.program.trim() || null : null,
          year_section: typeof body.year_section === "string" ? body.year_section.trim() || null : null,
        })
        .eq("id", user.id);

      if (studentError) {
        console.error(studentError);
        return NextResponse.json(
          { error: "Failed to update student information." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      message: "Profile updated successfully.",
    });
  } catch (error) {
    console.error("Profile API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
