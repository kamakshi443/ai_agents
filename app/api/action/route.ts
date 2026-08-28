import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { approved, action } = await request.json();

    if (!action) {
      return NextResponse.json(
        {
          success: false,
          message: "No action found"
        },
        {
          status: 400
        }
      );
    }

    if (!approved) {
      return NextResponse.json({
        success: true,
        status: "rejected",
        message: "Action rejected by user"
      });
    }

    // Simulate the real action.
    // Later this could call:
    // Jira API
    // Database
    // CRM
    // Slack
    // Email service

    const ticket = {
      id: `ticket_${Date.now()}`,
      customerId: action.arguments.customerId,
      issue: action.arguments.issue,
      priority: action.arguments.priority,
      status: "created",
      createdAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      status: "completed",
      message: "Support ticket created successfully",
      ticket
    });

  } catch (error) {
    console.error("Action error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to execute action"
      },
      {
        status: 500
      }
    );
  }
}