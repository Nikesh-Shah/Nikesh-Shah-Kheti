import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, FileCheck2 } from "lucide-react";

const VendorVerificationNotice = () => {
  return (
    <Card className="border-amber-200 bg-amber-50/40">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-amber-700">
            <ShieldAlert className="h-5 w-5" />
            Vendor verification pending
          </CardTitle>
          <Badge variant="secondary" className="bg-amber-100 text-amber-700">
            Pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-amber-800">
          Your vendor profile is awaiting admin approval. You can update your profile and upload PAN/license documents, but product listing and seller actions stay locked until verification.
        </p>
        <p className="text-sm text-amber-700 flex items-center gap-2">
          <FileCheck2 className="h-4 w-4" />
          Complete your profile details to speed up approval.
        </p>
      </CardContent>
    </Card>
  );
};

export default VendorVerificationNotice;
